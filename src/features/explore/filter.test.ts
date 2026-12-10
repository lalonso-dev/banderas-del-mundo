import { describe, expect, it } from 'vitest'
import { countries } from '../../data/countries.ts'
import { filterCountries, hasActiveFilters, NO_FILTERS } from './filter.ts'

const iso = (list: { iso2: string }[]) => list.map((c) => c.iso2)

describe('filterCountries', () => {
  it('sin filtros devuelve los 195', () => {
    expect(filterCountries(countries, NO_FILTERS)).toHaveLength(195)
    expect(hasActiveFilters(NO_FILTERS)).toBe(false)
  })
  it('busca por nombre sin importar acentos ni mayúsculas', () => {
    expect(iso(filterCountries(countries, { ...NO_FILTERS, query: 'MEXICO' }))).toEqual(['MX'])
    expect(iso(filterCountries(countries, { ...NO_FILTERS, query: '  peru ' }))).toEqual(['PE'])
    expect(filterCountries(countries, { ...NO_FILTERS, query: 'zzzz' })).toEqual([])
  })
  it('filtra por continente', () => {
    const r = filterCountries(countries, { ...NO_FILTERS, continent: 'oceania' })
    expect(r.length).toBeGreaterThan(8)
    expect(r.every((c) => c.continent === 'oceania')).toBe(true)
  })
  it('filtra por color', () => {
    const r = iso(filterCountries(countries, { ...NO_FILTERS, color: 'verde' }))
    expect(r).toContain('MX')
    expect(r).not.toContain('JP')
  })
  it('filtra banderas con estrellas', () => {
    const r = iso(filterCountries(countries, { ...NO_FILTERS, stars: true }))
    expect(r).toContain('US')
    expect(r).not.toContain('MX')
  })
  it('combina filtros', () => {
    const r = iso(filterCountries(countries, { query: '', continent: 'sudamerica', color: 'amarillo', stars: true }))
    expect(r).toEqual(['BR', 'SR', 'VE'])
  })
})
