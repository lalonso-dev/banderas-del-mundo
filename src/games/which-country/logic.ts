import type { Country } from '../../types/country.ts'
import { poolFor } from '../shared/pool.ts'
import { shuffle, type Rng } from '../shared/random.ts'
import type { GameConfig, Level } from '../shared/types.ts'

export const ROUNDS = 8

export const OPTION_COUNT: Record<Level, number> = { facil: 3, medio: 4, dificil: 4 }

export interface Round {
  answer: Country
  /** Opciones ya barajadas; incluye la respuesta. */
  options: Country[]
}

/** Qué tan parecida es una bandera a otra: colores compartidos, mismo continente y estrellas. */
export function similarity(a: Country, b: Country): number {
  const colorsB = new Set(b.flag.colors.map((c) => c.name))
  const shared = a.flag.colors.filter((c) => colorsB.has(c.name)).length
  return shared * 2 + (a.continent === b.continent ? 1 : 0) + (a.flag.hasStars === b.flag.hasStars ? 1 : 0)
}

/**
 * Distractores según el nivel:
 * - fácil: de otros continentes, que casi nunca se parecen a la respuesta;
 * - medio: al azar entre los países con los que se juega;
 * - difícil: banderas parecidas (mismos colores, mismo continente).
 */
export function pickDistractors(level: Level, answer: Country, pool: readonly Country[], all: readonly Country[], rng: Rng): Country[] {
  const needed = OPTION_COUNT[level] - 1
  let candidates: Country[]
  if (level === 'facil') {
    candidates = shuffle(
      all.filter((c) => c.continent !== answer.continent),
      rng,
    )
  } else if (level === 'medio') {
    candidates = shuffle(
      pool.filter((c) => c.iso2 !== answer.iso2),
      rng,
    )
  } else {
    const shuffled = shuffle(
      pool.filter((c) => c.iso2 !== answer.iso2),
      rng,
    )
    candidates = shuffled.sort((a, b) => similarity(b, answer) - similarity(a, answer)).slice(0, needed * 4)
    candidates = shuffle(candidates, rng)
  }
  const picked = candidates.slice(0, needed)
  // Si el continente elegido es muy chico, completa con países de cualquier lugar.
  if (picked.length < needed) {
    const extra = shuffle(
      all.filter((c) => c.iso2 !== answer.iso2 && !picked.some((p) => p.iso2 === c.iso2)),
      rng,
    )
    picked.push(...extra.slice(0, needed - picked.length))
  }
  return picked
}

export function buildRounds(config: GameConfig, all: readonly Country[], rng: Rng = Math.random, count = ROUNDS): Round[] {
  const pool = poolFor(all, config.continent)
  const answers = shuffle(pool, rng).slice(0, Math.min(count, pool.length))
  return answers.map((answer) => ({
    answer,
    options: shuffle([answer, ...pickDistractors(config.level, answer, pool, all, rng)], rng),
  }))
}

export interface GameState {
  rounds: Round[]
  index: number
  /** ISO2 de las opciones equivocadas en la pregunta actual. */
  wrong: string[]
  /** Preguntas acertadas al primer intento. */
  firstTry: number
  status: 'asking' | 'answered' | 'finished'
}

export type GameAction = { type: 'choose'; iso2: string } | { type: 'next' }

export function createGame(rounds: Round[]): GameState {
  return { rounds, index: 0, wrong: [], firstTry: 0, status: 'asking' }
}

export const currentRound = (state: GameState): Round => state.rounds[state.index]

/** Elegir una opción equivocada la desactiva y deja intentar otra vez; no quita nada. */
export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'choose') {
    if (state.status !== 'asking' || state.wrong.includes(action.iso2)) return state
    if (action.iso2 === currentRound(state).answer.iso2) {
      return { ...state, status: 'answered', firstTry: state.firstTry + (state.wrong.length === 0 ? 1 : 0) }
    }
    return { ...state, wrong: [...state.wrong, action.iso2] }
  }
  if (state.status !== 'answered') return state
  if (state.index + 1 >= state.rounds.length) return { ...state, status: 'finished' }
  return { ...state, index: state.index + 1, wrong: [], status: 'asking' }
}
