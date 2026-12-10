import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Feature, Geometry } from 'geojson'
import { describe, expect, it } from 'vitest'
import { feature } from 'topojson-client'
import type { Topology } from 'topojson-specification'
import { countries } from '../src/data/countries.ts'
import { edgeCopies, unwrapAntimeridian } from '../src/map/geometry.ts'
import type { WorldGeo } from '../src/map/useWorldGeo.ts'
import { buildWorldLayers, CONTINENT_VIEWS, flagMinZoom, SMALL_COUNTRY_KM2 } from '../src/map/world.ts'
import { CONTINENT_IDS } from '../src/types/country.ts'

const topo = JSON.parse(readFileSync(resolve(import.meta.dirname, '../public/geo/world.topo.json'), 'utf8')) as Topology
const collection = feature(topo, topo.objects.countries) as unknown as { features: Feature[] }
const geo: WorldGeo = new Map(collection.features.map((f) => [String(f.id), unwrapAntimeridian(f.geometry)]))

const lngs = (g: Geometry): number[] => {
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
  return polys.flatMap((p) => p.flatMap((ring) => ring.map((pos) => pos[0])))
}

describe('topología', () => {
  it('cada país aparece una sola vez, para que ninguna pieza pise a otra (Australia traía dos)', () => {
    const ids = collection.features.map((f) => String(f.id))
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('Australia conserva el continente entero', () => {
    const [min, max] = [Math.min(...lngs(geo.get('AU')!)), Math.max(...lngs(geo.get('AU')!))]
    expect(min).toBeLessThan(115)
    expect(max).toBeGreaterThan(150)
  })
})

describe('edgeCopies', () => {
  it('Rusia y Fiyi se repiten al otro lado del borde, corridas -360 grados', () => {
    for (const iso of ['RU', 'FJ']) {
      const copies = edgeCopies(geo.get(iso)!, false)
      expect(copies.length, iso).toBe(1)
      const xs = lngs(copies[0])
      expect(Math.min(...xs), iso).toBeLessThan(-170)
      expect(Math.max(...xs), iso).toBeLessThan(-170 + 20)
    }
  })
  it('un país que no cruza el borde no genera copias', () => {
    expect(edgeCopies(geo.get('MX')!, false)).toEqual([])
    expect(edgeCopies(geo.get('BR')!, false)).toEqual([])
  })
  it('las islas del Pacífico en longitudes negativas se repiten a +360 solo si se pide', () => {
    expect(edgeCopies(geo.get('WS')!, false)).toEqual([])
    const copies = edgeCopies(geo.get('WS')!, true)
    expect(copies.length).toBe(1)
    expect(Math.min(...lngs(copies[0]))).toBeGreaterThan(180)
  })
  it('Nueva Zelanda solo repite las Chatham, no sus islas principales', () => {
    const copies = edgeCopies(geo.get('NZ')!, true)
    expect(copies.length).toBe(1)
    const xs = lngs(copies[0])
    expect(Math.min(...xs)).toBeGreaterThan(180)
    expect(Math.max(...xs)).toBeLessThan(190)
  })
})

describe('flagMinZoom', () => {
  it('los países grandes muestran su bandera antes que los chicos', () => {
    expect(flagMinZoom(17_000_000)).toBeLessThan(flagMinZoom(30_000))
    expect(flagMinZoom(30_000)).toBeLessThan(flagMinZoom(300))
  })
  it('queda entre 1 y 7 incluso para el Vaticano y para áreas inválidas', () => {
    expect(flagMinZoom(0.44)).toBe(7)
    expect(flagMinZoom(0)).toBe(7)
    expect(flagMinZoom(17_000_000)).toBeGreaterThanOrEqual(1)
  })
  it('es múltiplo de 0.5 para coincidir con los pasos de zoom del mapa', () => {
    for (const c of countries) expect((flagMinZoom(c.areaKm2) * 2) % 1).toBe(0)
  })
})

describe('buildWorldLayers', () => {
  const layers = buildWorldLayers(geo, countries)
  const ids = (list: { id: string }[]) => new Set(list.map((x) => x.id))

  it('cada país tiene una bandera sobre el mapa y algo tocable', () => {
    expect(ids(layers.markers).size).toBe(195)
    const touchable = new Set([...ids(layers.features), ...ids(layers.circles)])
    expect(touchable.size).toBe(195)
  })
  it('los países chicos y sin polígono llevan círculo; los grandes no', () => {
    const circle = ids(layers.circles)
    expect(circle.has('TV')).toBe(true)
    expect(circle.has('VA')).toBe(true)
    expect(circle.has('SG')).toBe(true)
    expect(circle.has('MX')).toBe(false)
    for (const c of countries) {
      if (c.areaKm2 < SMALL_COUNTRY_KM2) expect(circle.has(c.iso2), c.iso2).toBe(true)
    }
  })
  it('los países del Pacífico en longitudes negativas tienen su copia de bandera al este', () => {
    const samoa = layers.markers.filter((m) => m.id === 'WS')
    expect(samoa.length).toBe(2)
    expect(samoa.some((m) => m.center[1] > 180)).toBe(true)
  })
  it('cada continente tiene un encuadre válido y contiene a casi todos sus países', () => {
    for (const id of CONTINENT_IDS) {
      const [[s, w], [n, e]] = CONTINENT_VIEWS[id]
      expect(s).toBeLessThan(n)
      expect(w).toBeLessThan(e)
    }
    // Rusia es Europa por decisión del proyecto pero casi todo su territorio queda al este del encuadre.
    // Un país está dentro si alguna de sus banderas (original o copia del borde) cae en el encuadre.
    const outside = countries.filter((c) => {
      const [[s, w], [n, e]] = CONTINENT_VIEWS[c.continent]
      return !layers.markers.some((m) => m.id === c.iso2 && m.center[0] >= s && m.center[0] <= n && m.center[1] >= w && m.center[1] <= e)
    })
    expect(outside.map((c) => c.iso2)).toEqual(['RU'])
  })
})
