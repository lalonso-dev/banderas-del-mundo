import type { Rng } from '../../games/shared/random.ts'
import type { ContinentId, Country } from '../../types/country.ts'
import { CONTINENT_IDS } from '../../types/country.ts'

/** Suma de las estrellas ganadas en todos los juegos. */
export function totalStars(stars: Readonly<Record<string, number>>): number {
  return Object.values(stars).reduce((sum, n) => sum + n, 0)
}

export interface ContinentStamps {
  continent: ContinentId
  /** Todos los países del continente, en el orden de la lista recibida. */
  countries: Country[]
  /** ISO2 de los que ya tienen sello. */
  discovered: ReadonlySet<string>
  found: number
}

/** Agrupa los países por continente y marca cuáles ya se descubrieron. Ignora códigos que no existen. */
export function stampsByContinent(list: readonly Country[], discovered: readonly string[]): ContinentStamps[] {
  const seen = new Set(discovered)
  return CONTINENT_IDS.map((continent) => {
    const inContinent = list.filter((c) => c.continent === continent)
    const found = new Set(inContinent.filter((c) => seen.has(c.iso2)).map((c) => c.iso2))
    return { continent, countries: inContinent, discovered: found, found: found.size }
  })
}

/** Cuántos países con sello hay en total (solo cuenta los que existen en la lista). */
export function discoveredCount(list: readonly Country[], discovered: readonly string[]): number {
  const seen = new Set(discovered)
  return list.filter((c) => seen.has(c.iso2)).length
}

export interface ResetProblem {
  a: number
  b: number
  op: '+' | '-'
  answer: number
}

/** Cuenta de dos cifras que pide un adulto para borrar el progreso. Nunca da resultado negativo. */
export function makeResetProblem(rng: Rng = Math.random): ResetProblem {
  const between = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1))
  if (rng() < 0.5) {
    const a = between(21, 59)
    const b = between(13, 38)
    return { a, b, op: '+', answer: a + b }
  }
  const a = between(51, 99)
  const b = between(13, 48)
  return { a, b, op: '-', answer: a - b }
}

/** Acepta el número con espacios alrededor y rechaza cualquier otra cosa. */
export function isResetAnswerCorrect(problem: ResetProblem, input: string): boolean {
  const text = input.trim()
  if (!/^\d{1,3}$/.test(text)) return false
  return Number(text) === problem.answer
}
