import { normalizeText } from '../../lib/text.ts'
import type { ColorName, ContinentId, Country } from '../../types/country.ts'

export interface ExploreFilters {
  query: string
  continent: ContinentId | null
  color: ColorName | null
  stars: boolean
}

export const NO_FILTERS: ExploreFilters = { query: '', continent: null, color: null, stars: false }

export function hasActiveFilters(f: ExploreFilters): boolean {
  return f.query.trim() !== '' || f.continent !== null || f.color !== null || f.stars
}

export function filterCountries(countries: readonly Country[], f: ExploreFilters): Country[] {
  const q = normalizeText(f.query)
  return countries.filter((c) => {
    if (f.continent && c.continent !== f.continent) return false
    if (f.color && !c.flag.colors.some((k) => k.name === f.color)) return false
    if (f.stars && !c.flag.hasStars) return false
    if (q && !normalizeText(c.nameEs).includes(q)) return false
    return true
  })
}
