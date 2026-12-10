import type { Country } from '../types/country.ts'

export function flagUrl(country: Pick<Country, 'flag'>): string {
  return `${import.meta.env.BASE_URL}${country.flag.svg.replace(/^\//, '')}`
}
