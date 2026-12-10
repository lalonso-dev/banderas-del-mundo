import type { ContinentId, Country } from '../types/country.ts'
import raw from './countries.json'

export const countries = raw as Country[]

export const countryByIso2: ReadonlyMap<string, Country> = new Map(countries.map((c) => [c.iso2, c]))

export function countriesByContinent(id: ContinentId): Country[] {
  return countries.filter((c) => c.continent === id)
}
