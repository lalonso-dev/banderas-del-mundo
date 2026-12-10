import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Topology } from 'topojson-specification'
import { CAPITALS_ES } from '../scripts/data/capitals-es.ts'
import { CONTINENT_IDS, type Country } from '../src/types/country.ts'

const ROOT = resolve(import.meta.dirname, '..')
const countries = JSON.parse(readFileSync(resolve(ROOT, 'src/data/countries.json'), 'utf8')) as Country[]
const topo = JSON.parse(readFileSync(resolve(ROOT, 'public/geo/world.topo.json'), 'utf8')) as Topology
const byIso2 = new Map(countries.map((c) => [c.iso2, c]))
const topoIds = new Set(
  (topo.objects.countries as { geometries: { id: string }[] }).geometries.map((g) => g.id),
)

const colorNames = (iso2: string) => byIso2.get(iso2)!.flag.colors.map((c) => c.name).sort()

describe('conjunto de países', () => {
  it('tiene 195 países con ISO2, ISO3 y ccn3 únicos', () => {
    expect(countries).toHaveLength(195)
    for (const key of ['iso2', 'iso3', 'ccn3'] as const) {
      expect(new Set(countries.map((c) => c[key])).size).toBe(195)
    }
  })
  it('incluye Vaticano y Palestina, y deja fuera Taiwán, Kosovo y territorios', () => {
    for (const iso2 of ['VA', 'PS', 'MX']) expect(byIso2.has(iso2)).toBe(true)
    for (const iso2 of ['TW', 'XK', 'PR', 'GL', 'EH']) expect(byIso2.has(iso2)).toBe(false)
  })
  it('tiene la tabla de capitales sin sobrantes ni faltantes', () => {
    expect(Object.keys(CAPITALS_ES).sort()).toEqual(countries.map((c) => c.iso2).sort())
  })
})

describe('datos por país', () => {
  it('cada país tiene nombre, capital, área y coordenadas válidas', () => {
    for (const c of countries) {
      expect(c.nameEs.length, c.iso2).toBeGreaterThan(1)
      expect(c.capitalEs.length, c.iso2).toBeGreaterThan(1)
      expect(c.areaKm2, c.iso2).toBeGreaterThan(0)
      expect(Math.abs(c.latlng[0]), c.iso2).toBeLessThanOrEqual(90)
      expect(Math.abs(c.latlng[1]), c.iso2).toBeLessThanOrEqual(180)
      expect(c.languagesEs.length, c.iso2).toBeGreaterThan(0)
    }
  })
  it('los vecinos son países del conjunto y no incluyen al propio país', () => {
    for (const c of countries) {
      for (const b of c.borders) {
        expect(byIso2.has(b), `${c.iso2} -> ${b}`).toBe(true)
        expect(b).not.toBe(c.iso2)
      }
    }
    expect(byIso2.get('MX')!.borders).toEqual(['BZ', 'GT', 'US'])
  })
  it('usa los 6 continentes y ninguno queda vacío', () => {
    for (const id of CONTINENT_IDS) {
      expect(countries.filter((c) => c.continent === id).length, id).toBeGreaterThan(5)
    }
    expect(byIso2.get('MX')!.continent).toBe('norteamerica')
    expect(byIso2.get('GT')!.continent).toBe('norteamerica')
    expect(byIso2.get('AR')!.continent).toBe('sudamerica')
    expect(byIso2.get('AU')!.continent).toBe('oceania')
  })
  it('los nombres usan es-MX', () => {
    expect(byIso2.get('MX')!.nameEs).toBe('México')
    expect(byIso2.get('DE')!.nameEs).toBe('Alemania')
    expect(byIso2.get('US')!.nameEs).toBe('Estados Unidos')
    expect(byIso2.get('MX')!.capitalEs).toBe('Ciudad de México')
    expect(byIso2.get('MX')!.currencyEs).toEqual([{ code: 'MXN', name: 'peso mexicano' }])
    expect(byIso2.get('MX')!.languagesEs).toEqual(['español'])
  })
})

describe('banderas', () => {
  it('cada país tiene su SVG copiado en public y al menos un color', () => {
    for (const c of countries) {
      expect(existsSync(resolve(ROOT, 'public', c.flag.svg.slice(1))), c.iso2).toBe(true)
      expect(c.flag.colors.length, c.iso2).toBeGreaterThan(0)
      for (const color of c.flag.colors) expect(color.hex).toMatch(/^#[0-9a-f]{6}$/)
    }
  })
  it('extrae los colores esperados de banderas conocidas', () => {
    expect(colorNames('JP')).toEqual(['blanco', 'rojo'])
    expect(colorNames('DE')).toEqual(['amarillo', 'negro', 'rojo'])
    expect(colorNames('IT')).toEqual(['blanco', 'rojo', 'verde'])
    expect(colorNames('FR')).toEqual(['azul', 'blanco', 'rojo'])
    expect(colorNames('AR')).toEqual(expect.arrayContaining(['blanco', 'celeste']))
    expect(colorNames('MX')).toEqual(expect.arrayContaining(['blanco', 'rojo', 'verde']))
    expect(colorNames('MA')).toEqual(['rojo', 'verde'])
  })
  it('ordena los colores de mayor a menor peso', () => {
    for (const c of countries) {
      const w = c.flag.colors.map((x) => x.weight)
      expect(w, c.iso2).toEqual([...w].sort((a, b) => b - a))
    }
  })
  it('marca estrellas y banderas simples para colorear', () => {
    expect(byIso2.get('US')!.flag.hasStars).toBe(true)
    expect(byIso2.get('MX')!.flag.hasStars).toBe(false)
    expect(byIso2.get('DE')!.flag.coloring).toEqual({ simple: true, zones: 3 })
    expect(byIso2.get('US')!.flag.coloring.simple).toBe(false)
    expect(countries.filter((c) => c.flag.coloring.simple).length).toBeGreaterThanOrEqual(40)
  })
})

describe('geometrías', () => {
  it('hasPolygon coincide con la presencia en el TopoJSON recortado', () => {
    for (const c of countries) expect(topoIds.has(c.iso2), c.iso2).toBe(c.geo.hasPolygon)
    expect(countries.filter((c) => c.geo.hasPolygon).length).toBeGreaterThan(185)
  })
  it('el TopoJSON no trae países fuera del conjunto', () => {
    for (const id of topoIds) expect(byIso2.has(id), id).toBe(true)
  })
})
