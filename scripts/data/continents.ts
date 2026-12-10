import type { ContinentId } from '../../src/types/country.ts'

/**
 * Asigna uno de los 6 continentes escolares a partir de region/subregion del dataset.
 * América se divide: Norteamérica incluye Centroamérica y el Caribe, como en la SEP.
 * Los casos transcontinentales se fijan aquí de forma explícita.
 */
export const CONTINENT_OVERRIDES: Record<string, ContinentId> = {
  // Se rellena si el reporte del script muestra algún caso que corregir.
}

export function continentOf(iso2: string, region: string, subregion: string): ContinentId {
  const override = CONTINENT_OVERRIDES[iso2]
  if (override) return override
  switch (region) {
    case 'Africa':
      return 'africa'
    case 'Asia':
      return 'asia'
    case 'Europe':
      return 'europa'
    case 'Oceania':
      return 'oceania'
    case 'Americas':
      return subregion === 'South America' ? 'sudamerica' : 'norteamerica'
    default:
      throw new Error(`Región sin continente: ${iso2} (${region})`)
  }
}
