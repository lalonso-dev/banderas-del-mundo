import { describe, expect, it } from 'vitest'
import { countries } from '../../data/countries.ts'
import { seededRng } from '../shared/random.ts'
import { LEVEL_IDS } from '../shared/types.ts'
import {
  buildPuzzles,
  createPuzzle,
  currentCountry,
  groupIdenticalPieces,
  isCorrectDrop,
  isLast,
  LEVELS,
  pieceCount,
  puzzleReducer,
  totalPieces,
  trayPieces,
  type PuzzleState,
} from './logic.ts'

const start = (level: 'facil' | 'medio' | 'dificil' = 'facil') =>
  createPuzzle(buildPuzzles({ level, continent: null }, countries, seededRng(3)), LEVELS[level], seededRng(9))

const solve = (state: PuzzleState): PuzzleState => {
  let s = state
  for (let i = 0; i < pieceCount(s.level); i++) s = puzzleReducer(s, { type: 'place', piece: i, slot: i })
  return s
}

describe('buildPuzzles', () => {
  it('arma 3, 2 y 2 banderas distintas según el nivel', () => {
    for (const level of LEVEL_IDS) {
      const list = buildPuzzles({ level, continent: null }, countries, seededRng(1))
      expect(list).toHaveLength(LEVELS[level].puzzles)
      expect(new Set(list.map((c) => c.iso2)).size).toBe(list.length)
    }
  })
  it('respeta el continente', () => {
    const list = buildPuzzles({ level: 'facil', continent: 'europa' }, countries, seededRng(2))
    expect(list.every((c) => c.continent === 'europa')).toBe(true)
  })
  it('cuadrículas de 2x2, 3x3 y 4x4', () => {
    expect(LEVEL_IDS.map((l) => pieceCount(LEVELS[l]))).toEqual([4, 9, 16])
  })
})

describe('groupIdenticalPieces', () => {
  it('junta las piezas con la misma imagen y deja aparte las distintas', () => {
    const red = [255, 0, 0, 255]
    const blue = [0, 0, 255, 255]
    expect(groupIdenticalPieces([red, red, blue, red, blue])).toEqual([0, 0, 2, 0, 2])
  })
  it('tolera una diferencia mínima por el suavizado de bordes', () => {
    expect(groupIdenticalPieces([[255, 0, 0, 255], [252, 2, 0, 255]])).toEqual([0, 0])
  })
  it('no junta piezas de distinto tamaño', () => {
    expect(groupIdenticalPieces([[1, 2], [1, 2, 3]])).toEqual([0, 1])
  })
})

describe('isCorrectDrop', () => {
  it('acepta la casilla propia y la de una pieza idéntica', () => {
    const groups = [0, 0, 2, 3]
    expect(isCorrectDrop(groups, 1, 1)).toBe(true)
    expect(isCorrectDrop(groups, 1, 0)).toBe(true)
    expect(isCorrectDrop(groups, 2, 3)).toBe(false)
  })
})

describe('puzzleReducer', () => {
  it('al inicio todas las piezas esperan en la bandeja, barajadas', () => {
    const s = start('dificil')
    expect(trayPieces(s).slice().sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i))
    expect(s.slots.every((p) => p === null)).toBe(true)
  })
  it('poner una pieza la saca de la bandeja y suma un acierto limpio', () => {
    let s = start()
    s = puzzleReducer(s, { type: 'place', piece: 2, slot: 2 })
    expect(s.slots[2]).toBe(2)
    expect(trayPieces(s)).not.toContain(2)
    expect(s.firstTry).toBe(1)
  })
  it('una pieza que ya falló no cuenta como acierto limpio, y fallar dos veces no cambia nada más', () => {
    let s = start()
    s = puzzleReducer(s, { type: 'miss', piece: 1 })
    const again = puzzleReducer(s, { type: 'miss', piece: 1 })
    expect(again).toBe(s)
    s = puzzleReducer(s, { type: 'place', piece: 1, slot: 1 })
    expect(s.firstTry).toBe(0)
  })
  it('no permite ocupar una casilla ocupada ni poner una pieza ya puesta', () => {
    let s = start()
    s = puzzleReducer(s, { type: 'place', piece: 0, slot: 0 })
    expect(puzzleReducer(s, { type: 'place', piece: 1, slot: 0 })).toBe(s)
    expect(puzzleReducer(s, { type: 'place', piece: 0, slot: 1 })).toBe(s)
  })
  it('al completar queda resuelto y ya no acepta piezas', () => {
    const s = solve(start())
    expect(s.status).toBe('solved')
    expect(s.firstTry).toBe(4)
    expect(puzzleReducer(s, { type: 'miss', piece: 0 })).toBe(s)
  })
  it('avanza solo cuando está resuelto y limpia el tablero', () => {
    let s = start()
    expect(puzzleReducer(s, { type: 'next' })).toBe(s)
    const first = currentCountry(s).iso2
    s = puzzleReducer(solve(s), { type: 'next' })
    expect(s.index).toBe(1)
    expect(currentCountry(s).iso2).not.toBe(first)
    expect(s.status).toBe('playing')
    expect(s.slots.every((p) => p === null)).toBe(true)
    expect(s.missed).toEqual([])
    expect(s.firstTry).toBe(4)
  })
  it('la última bandera no avanza y el total cuenta todas las piezas', () => {
    let s = start()
    while (!isLast(s)) s = puzzleReducer(solve(s), { type: 'next' })
    s = solve(s)
    expect(puzzleReducer(s, { type: 'next' })).toBe(s)
    expect(s.firstTry).toBe(totalPieces(s))
    expect(totalPieces(s)).toBe(12)
  })
})
