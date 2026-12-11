import type { Country } from '../../types/country.ts'
import { poolFor } from '../shared/pool.ts'
import { shuffle, type Rng } from '../shared/random.ts'
import type { GameConfig, Level } from '../shared/types.ts'

export interface PuzzleLevel {
  cols: number
  rows: number
  /** Banderas que se arman en una partida. */
  puzzles: number
}

export const LEVELS: Record<Level, PuzzleLevel> = {
  facil: { cols: 2, rows: 2, puzzles: 3 },
  medio: { cols: 3, rows: 3, puzzles: 2 },
  dificil: { cols: 4, rows: 4, puzzles: 2 },
}

export const pieceCount = (level: PuzzleLevel): number => level.cols * level.rows

export function buildPuzzles(config: GameConfig, all: readonly Country[], rng: Rng = Math.random): Country[] {
  const pool = poolFor(all, config.continent)
  return shuffle(pool, rng).slice(0, LEVELS[config.level].puzzles)
}

/**
 * Pieza `piece` en la casilla `slot`: acierta si es la suya o si se ve igual que la suya
 * (un banderín de tres franjas tiene piezas idénticas, y cualquiera sirve).
 * `groups[i]` es el grupo de piezas idénticas de la pieza i.
 */
export function isCorrectDrop(groups: readonly number[], piece: number, slot: number): boolean {
  return piece === slot || (groups[piece] !== undefined && groups[piece] === groups[slot])
}

/** Agrupa piezas por su imagen: `pieces[i]` son los píxeles de la pieza i. Devuelve el grupo (el índice menor) de cada una. */
export function groupIdenticalPieces(pieces: readonly ArrayLike<number>[], tolerance = 6): number[] {
  const groups: number[] = []
  for (let i = 0; i < pieces.length; i++) {
    let group = i
    for (let j = 0; j < i; j++) {
      if (groups[j] === j && meanDifference(pieces[i], pieces[j]) <= tolerance) {
        group = j
        break
      }
    }
    groups.push(group)
  }
  return groups
}

function meanDifference(a: ArrayLike<number>, b: ArrayLike<number>): number {
  if (a.length !== b.length || a.length === 0) return Infinity
  let total = 0
  for (let i = 0; i < a.length; i++) total += Math.abs(a[i] - b[i])
  return total / a.length
}

export interface PuzzleState {
  countries: Country[]
  level: PuzzleLevel
  /** Orden en que las piezas esperan fuera del tablero, una lista por bandera. */
  trays: number[][]
  index: number
  /** Pieza puesta en cada casilla, o null. */
  slots: (number | null)[]
  /** Piezas que ya se probaron en un lugar equivocado en esta bandera. */
  missed: number[]
  /** Piezas puestas bien sin haberse equivocado, en toda la partida. */
  firstTry: number
  status: 'playing' | 'solved'
}

export type PuzzleAction =
  | { type: 'place'; piece: number; slot: number }
  | { type: 'miss'; piece: number }
  | { type: 'next' }

export function createPuzzle(countries: Country[], level: PuzzleLevel, rng: Rng = Math.random): PuzzleState {
  const order = Array.from({ length: pieceCount(level) }, (_, i) => i)
  return {
    countries,
    level,
    trays: countries.map(() => shuffle(order, rng)),
    index: 0,
    slots: order.map(() => null),
    missed: [],
    firstTry: 0,
    status: 'playing',
  }
}

export const currentCountry = (state: PuzzleState): Country => state.countries[state.index]

/** Piezas que todavía esperan fuera del tablero, en su orden. */
export function trayPieces(state: PuzzleState): number[] {
  return state.trays[state.index].filter((piece) => !state.slots.includes(piece))
}

export const totalPieces = (state: PuzzleState): number => state.countries.length * pieceCount(state.level)

export const isLast = (state: PuzzleState): boolean => state.index + 1 >= state.countries.length

export function puzzleReducer(state: PuzzleState, action: PuzzleAction): PuzzleState {
  switch (action.type) {
    case 'place': {
      if (state.status !== 'playing') return state
      const { piece, slot } = action
      if (state.slots[slot] !== null || state.slots.includes(piece)) return state
      const slots = state.slots.map((p, i) => (i === slot ? piece : p))
      const clean = !state.missed.includes(piece)
      return {
        ...state,
        slots,
        firstTry: state.firstTry + (clean ? 1 : 0),
        status: slots.every((p) => p !== null) ? 'solved' : 'playing',
      }
    }
    case 'miss':
      if (state.status !== 'playing' || state.missed.includes(action.piece)) return state
      return { ...state, missed: [...state.missed, action.piece] }
    case 'next':
      if (state.status !== 'solved' || isLast(state)) return state
      return { ...state, index: state.index + 1, slots: state.slots.map(() => null), missed: [], status: 'playing' }
  }
}
