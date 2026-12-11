import type { Country } from '../../types/country.ts'
import { poolFor } from '../shared/pool.ts'
import { shuffle, type Rng } from '../shared/random.ts'
import type { GameConfig, Level } from '../shared/types.ts'

/** 'flag-flag': dos banderas iguales. 'flag-name': una bandera y el nombre de su país. */
export type PairMode = 'flag-flag' | 'flag-name'

export interface LevelSetup {
  pairs: number
  mode: PairMode
}

export const LEVELS: Record<Level, LevelSetup> = {
  facil: { pairs: 6, mode: 'flag-flag' },
  medio: { pairs: 8, mode: 'flag-name' },
  dificil: { pairs: 12, mode: 'flag-name' },
}

export interface Card {
  /** Posición única en el tablero. */
  id: number
  /** ISO2 del país: dos cartas con el mismo `pair` son pareja. */
  pair: string
  kind: 'flag' | 'name'
}

export interface MemoryState {
  cards: Card[]
  /** Ids de las cartas boca arriba que aún no se resuelven (0, 1 o 2). */
  flipped: number[]
  /** ISO2 de las parejas ya encontradas. */
  matched: string[]
  /** Intentos: cada vez que se voltean dos cartas. */
  moves: number
}

export function buildDeck(config: GameConfig, all: readonly Country[], rng: Rng = Math.random): Card[] {
  const { pairs, mode } = LEVELS[config.level]
  const pool = poolFor(all, config.continent)
  const chosen = shuffle(pool, rng).slice(0, Math.min(pairs, pool.length))
  const cards: Omit<Card, 'id'>[] = chosen.flatMap((c) => [
    { pair: c.iso2, kind: 'flag' as const },
    { pair: c.iso2, kind: mode === 'flag-flag' ? ('flag' as const) : ('name' as const) },
  ])
  return shuffle(cards, rng).map((c, id) => ({ ...c, id }))
}

export function createMemory(cards: Card[]): MemoryState {
  return { cards, flipped: [], matched: [], moves: 0 }
}

const cardById = (state: MemoryState, id: number) => state.cards.find((c) => c.id === id)

export function isFaceUp(state: MemoryState, card: Card): boolean {
  return state.flipped.includes(card.id) || state.matched.includes(card.pair)
}

/** Voltea una carta. Ignora las que ya están boca arriba y no deja voltear una tercera mientras se resuelve la pareja. */
export function flip(state: MemoryState, id: number): MemoryState {
  const card = cardById(state, id)
  if (!card || state.flipped.length >= 2 || isFaceUp(state, card)) return state
  const flipped = [...state.flipped, id]
  return { ...state, flipped, moves: flipped.length === 2 ? state.moves + 1 : state.moves }
}

/** ¿Las dos cartas volteadas son pareja? */
export function isMatch(state: MemoryState): boolean {
  if (state.flipped.length !== 2) return false
  const [a, b] = state.flipped.map((id) => cardById(state, id))
  return !!a && !!b && a.pair === b.pair
}

/** Cierra el turno: la pareja se queda boca arriba; si no, las dos cartas se vuelven a tapar. */
export function resolve(state: MemoryState): MemoryState {
  if (state.flipped.length !== 2) return state
  const match = isMatch(state)
  const pair = cardById(state, state.flipped[0])?.pair
  return { ...state, flipped: [], matched: match && pair ? [...state.matched, pair] : state.matched }
}

export function isComplete(state: MemoryState): boolean {
  return state.cards.length > 0 && state.matched.length * 2 === state.cards.length
}

/** Intentos esperados para ganar con buena memoria: más holgado en los tableros grandes. */
export function starsRatio(pairs: number, moves: number): number {
  // Con `pairs` intentos sería perfecto (casi imposible); 1.6 veces ya es excelente.
  const excellent = Math.ceil(pairs * 1.6)
  const slow = pairs * 3
  if (moves <= excellent) return 1
  if (moves >= slow) return 0.3
  return 1 - ((moves - excellent) / (slow - excellent)) * 0.7
}
