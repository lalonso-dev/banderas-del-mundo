import type { Country } from '../../types/country.ts'
import { poolFor } from '../shared/pool.ts'
import { shuffle, type Rng } from '../shared/random.ts'
import type { GameConfig, Level } from '../shared/types.ts'

export const ROUNDS = 8

/** Tras este número de toques equivocados el juego muestra dónde está el país, sin castigo. */
export const MAX_MISSES = 2

/** Parte de los países (los más grandes primero) con los que se juega: los chicos son más difíciles de tocar. */
const POOL_SHARE: Record<Level, number> = { facil: 1 / 3, medio: 2 / 3, dificil: 1 }

/**
 * Países que pueden ser respuesta según el nivel. Se ordenan por área y se toma la parte más grande,
 * así el nivel fácil funciona igual con todo el mundo (65 países) que con un continente chico (8 de 14).
 */
export function eligibleTargets(level: Level, pool: readonly Country[], rounds = ROUNDS): Country[] {
  const bySize = [...pool].sort((a, b) => b.areaKm2 - a.areaKm2)
  const count = Math.min(bySize.length, Math.max(rounds, Math.ceil(bySize.length * POOL_SHARE[level])))
  return bySize.slice(0, count)
}

export function buildTargets(config: GameConfig, all: readonly Country[], rng: Rng = Math.random, count = ROUNDS): Country[] {
  const eligible = eligibleTargets(config.level, poolFor(all, config.continent), count)
  return shuffle(eligible, rng).slice(0, Math.min(count, eligible.length))
}

export interface FindState {
  targets: Country[]
  index: number
  /** ISO2 de los países equivocados que ya tocó en esta pregunta. */
  misses: string[]
  /** País tocado en la última jugada (para resaltarlo), o null. */
  lastTap: { iso2: string; correct: boolean } | null
  firstTry: number
  /** found: lo encontró; revealed: se le mostró dónde estaba; finished: no quedan preguntas. */
  status: 'asking' | 'found' | 'revealed' | 'finished'
}

export type FindAction = { type: 'tap'; iso2: string } | { type: 'next' }

export function createFind(targets: Country[]): FindState {
  return { targets, index: 0, misses: [], lastTap: null, firstTry: 0, status: 'asking' }
}

export const currentTarget = (state: FindState): Country => state.targets[state.index]

export function findReducer(state: FindState, action: FindAction): FindState {
  if (action.type === 'tap') {
    if (state.status !== 'asking') return state
    const target = currentTarget(state)
    if (action.iso2 === target.iso2) {
      return {
        ...state,
        status: 'found',
        lastTap: { iso2: target.iso2, correct: true },
        firstTry: state.firstTry + (state.misses.length === 0 ? 1 : 0),
      }
    }
    // Tocar otra vez el mismo país equivocado no cuenta como un intento nuevo.
    if (state.misses.includes(action.iso2)) return { ...state, lastTap: { iso2: action.iso2, correct: false } }
    const misses = [...state.misses, action.iso2]
    if (misses.length >= MAX_MISSES) {
      return { ...state, misses, status: 'revealed', lastTap: { iso2: target.iso2, correct: true } }
    }
    return { ...state, misses, lastTap: { iso2: action.iso2, correct: false } }
  }
  if (state.status !== 'found' && state.status !== 'revealed') return state
  if (state.index + 1 >= state.targets.length) return { ...state, status: 'finished' }
  return { ...state, index: state.index + 1, misses: [], lastTap: null, status: 'asking' }
}
