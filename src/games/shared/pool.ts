import type { ContinentId, Country } from '../../types/country.ts'

/** Países entre los que se juega: todos, o solo los del continente elegido. */
export function poolFor(all: readonly Country[], continent: ContinentId | null): Country[] {
  return continent ? all.filter((c) => c.continent === continent) : [...all]
}

/** Descripción de la bandera sin decir de qué país es, para lectores de pantalla en los juegos de adivinar. */
export function flagColorsAlt(country: Country): string {
  const names = country.flag.colors.map((c) => c.name)
  return names.length > 0 ? `Una bandera con los colores ${names.join(', ')}` : 'Una bandera'
}
