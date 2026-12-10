import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Feature, Geometry } from 'geojson'
import { describe, expect, it } from 'vitest'
import { feature } from 'topojson-client'
import type { Topology } from 'topojson-specification'
import { countryBounds, unwrapAntimeridian } from '../src/map/geometry.ts'

const topo = JSON.parse(readFileSync(resolve(import.meta.dirname, '../public/geo/world.topo.json'), 'utf8')) as Topology
const collection = feature(topo, topo.objects.countries) as unknown as { features: Feature[] }
const geo = (iso2: string): Geometry => unwrapAntimeridian(collection.features.find((f) => f.id === iso2)!.geometry)

describe('countryBounds', () => {
  it('encuadra un país simple', () => {
    const [[s, w], [n, e]] = countryBounds(geo('MX'))!
    expect(s).toBeGreaterThan(13)
    expect(n).toBeLessThan(34)
    expect(w).toBeGreaterThan(-119)
    expect(e).toBeLessThan(-86)
  })
  it('Francia se encuadra en la metrópoli, sin la Guayana', () => {
    const [[s, w], [n, e]] = countryBounds(geo('FR'))!
    expect(s).toBeGreaterThan(40)
    expect(n).toBeLessThan(52)
    expect(w).toBeGreaterThan(-6)
    expect(e).toBeLessThan(10)
  })
  it('Indonesia conserva todo su archipiélago cercano', () => {
    const [[, w], [, e]] = countryBounds(geo('ID'))!
    expect(e - w).toBeGreaterThan(40)
  })
  it('Fiyi no abarca medio planeta por cruzar el antimeridiano', () => {
    const [[, w], [, e]] = countryBounds(geo('FJ'))!
    expect(e - w).toBeLessThan(10)
  })
  it('Rusia no salta al otro lado del mundo', () => {
    const [[, w], [, e]] = countryBounds(geo('RU'))!
    expect(w).toBeGreaterThan(0)
    expect(e).toBeGreaterThan(180)
    expect(e).toBeLessThan(195)
  })
  it('ningún anillo conserva saltos de más de 180 grados tras desenvolverlos', () => {
    for (const f of collection.features) {
      const g = unwrapAntimeridian(f.geometry)
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
      for (const poly of polys) {
        for (const ring of poly) {
          for (let i = 1; i < ring.length; i++) {
            expect(Math.abs(ring[i][0] - ring[i - 1][0]), String(f.id)).toBeLessThan(180)
          }
        }
      }
    }
  })
  it('devuelve null para geometrías sin polígonos', () => {
    expect(countryBounds({ type: 'Point', coordinates: [0, 0] })).toBeNull()
  })
})
