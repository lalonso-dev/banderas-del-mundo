import { describe, expect, it } from 'vitest'
import { countries } from '../../data/countries.ts'
import { seededRng } from '../shared/random.ts'
import { starsFromRatio } from '../shared/stars.ts'
import { LEVEL_IDS } from '../shared/types.ts'
import { buildDeck, createMemory, flip, isComplete, isFaceUp, isMatch, LEVELS, resolve, starsRatio } from './logic.ts'

const deck = (level: 'facil' | 'medio' | 'dificil' = 'facil', continent: 'oceania' | null = null) =>
  buildDeck({ level, continent }, countries, seededRng(5))

describe('buildDeck', () => {
  it('arma 6, 8 y 12 parejas según el nivel, con ids únicos y dos cartas por país', () => {
    for (const level of LEVEL_IDS) {
      const cards = deck(level)
      expect(cards).toHaveLength(LEVELS[level].pairs * 2)
      expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length)
      const counts = new Map<string, number>()
      for (const c of cards) counts.set(c.pair, (counts.get(c.pair) ?? 0) + 1)
      expect([...counts.values()].every((n) => n === 2)).toBe(true)
    }
  })
  it('fácil junta bandera con bandera; medio y difícil, bandera con nombre', () => {
    expect(deck('facil').every((c) => c.kind === 'flag')).toBe(true)
    for (const level of ['medio', 'dificil'] as const) {
      const cards = deck(level)
      expect(cards.filter((c) => c.kind === 'flag')).toHaveLength(cards.length / 2)
      expect(cards.filter((c) => c.kind === 'name')).toHaveLength(cards.length / 2)
    }
  })
  it('respeta el continente elegido', () => {
    const byIso = new Map(countries.map((c) => [c.iso2, c.continent]))
    expect(deck('dificil', 'oceania').every((c) => byIso.get(c.pair) === 'oceania')).toBe(true)
  })
  it('con un continente chico usa todas las parejas que haya', () => {
    const few = countries.filter((c) => c.continent === 'oceania').slice(0, 4)
    expect(buildDeck({ level: 'dificil', continent: 'oceania' }, few, seededRng(1))).toHaveLength(8)
  })
  it('es repetible con la misma semilla', () => {
    expect(deck('medio')).toEqual(deck('medio'))
  })
})

describe('turnos', () => {
  const cards = deck('facil')
  const pairOf = (state: ReturnType<typeof createMemory>, i: number) => state.cards.filter((c) => c.pair === state.cards[i].pair).map((c) => c.id)

  it('voltear dos cartas cuenta un intento y no deja voltear una tercera', () => {
    let s = createMemory(cards)
    s = flip(s, 0)
    expect(s.moves).toBe(0)
    s = flip(s, 1)
    expect(s.moves).toBe(1)
    expect(flip(s, 2)).toBe(s)
  })
  it('no voltea dos veces la misma carta', () => {
    const s = flip(createMemory(cards), 0)
    expect(flip(s, 0)).toBe(s)
    expect(s.flipped).toEqual([0])
  })
  it('una pareja se queda boca arriba al resolver', () => {
    let s = createMemory(cards)
    const [a, b] = pairOf(s, 0)
    s = flip(flip(s, a), b)
    expect(isMatch(s)).toBe(true)
    s = resolve(s)
    expect(s.flipped).toEqual([])
    expect(s.matched).toEqual([cards[0].pair])
    expect(isFaceUp(s, cards[a])).toBe(true)
    // Una carta ya emparejada no se puede voltear de nuevo.
    expect(flip(s, a)).toBe(s)
  })
  it('si no son pareja, las dos cartas se tapan de nuevo sin penalizar', () => {
    let s = createMemory(cards)
    const other = cards.find((c) => c.pair !== cards[0].pair)!
    s = flip(flip(s, 0), other.id)
    expect(isMatch(s)).toBe(false)
    s = resolve(s)
    expect(s.flipped).toEqual([])
    expect(s.matched).toEqual([])
    expect(isFaceUp(s, cards[0])).toBe(false)
  })
  it('resolver sin dos cartas volteadas no cambia nada', () => {
    const s = flip(createMemory(cards), 0)
    expect(resolve(s)).toBe(s)
  })
  it('se completa al encontrar todas las parejas', () => {
    let s = createMemory(cards)
    expect(isComplete(s)).toBe(false)
    for (const pair of new Set(cards.map((c) => c.pair))) {
      const [a, b] = s.cards.filter((c) => c.pair === pair).map((c) => c.id)
      s = resolve(flip(flip(s, a), b))
    }
    expect(isComplete(s)).toBe(true)
    expect(s.moves).toBe(6)
  })
})

describe('estrellas', () => {
  it('pocos intentos dan 3 estrellas y muchos siguen dando al menos 1', () => {
    expect(starsFromRatio(starsRatio(6, 8))).toBe(3)
    expect(starsFromRatio(starsRatio(6, 14))).toBe(2)
    expect(starsFromRatio(starsRatio(6, 60))).toBe(1)
    expect(starsRatio(12, 12)).toBe(1)
  })
})
