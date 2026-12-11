import { describe, expect, it } from 'vitest'
import { countries } from '../../data/countries.ts'
import { seededRng } from '../shared/random.ts'
import { buildTargets, createFind, currentTarget, eligibleTargets, findReducer, MAX_MISSES, ROUNDS } from './logic.ts'

const targets = buildTargets({ level: 'medio', continent: null }, countries, seededRng(4), 3)
const other = (iso2: string) => countries.find((c) => c.iso2 !== iso2 && !targets.some((t) => t.iso2 === c.iso2))!

describe('eligibleTargets', () => {
  it('fácil usa el tercio más grande, medio dos tercios y difícil todos', () => {
    const f = eligibleTargets('facil', countries)
    const m = eligibleTargets('medio', countries)
    const d = eligibleTargets('dificil', countries)
    expect(f).toHaveLength(65)
    expect(m).toHaveLength(130)
    expect(d).toHaveLength(195)
    expect(Math.min(...f.map((c) => c.areaKm2))).toBeGreaterThan(Math.min(...d.map((c) => c.areaKm2)))
    expect(f[0].iso2).toBe('RU')
  })
  it('en un continente chico siempre quedan al menos 8 países', () => {
    const oceania = countries.filter((c) => c.continent === 'oceania')
    expect(eligibleTargets('facil', oceania).length).toBeGreaterThanOrEqual(ROUNDS)
  })
  it('un grupo menor a 8 usa todos los que haya', () => {
    expect(eligibleTargets('facil', countries.slice(0, 3))).toHaveLength(3)
  })
})

describe('buildTargets', () => {
  it('arma 8 preguntas distintas del continente elegido', () => {
    for (const level of ['facil', 'medio', 'dificil'] as const) {
      const t = buildTargets({ level, continent: 'sudamerica' }, countries, seededRng(2))
      expect(t).toHaveLength(ROUNDS)
      expect(new Set(t.map((c) => c.iso2)).size).toBe(ROUNDS)
      expect(t.every((c) => c.continent === 'sudamerica')).toBe(true)
    }
  })
  it('en nivel fácil nunca pide un país diminuto', () => {
    const t = buildTargets({ level: 'facil', continent: null }, countries, seededRng(8))
    expect(Math.min(...t.map((c) => c.areaKm2))).toBeGreaterThan(100_000)
  })
})

describe('findReducer', () => {
  it('tocar el país correcto a la primera suma un punto', () => {
    let s = createFind(targets)
    s = findReducer(s, { type: 'tap', iso2: currentTarget(s).iso2 })
    expect(s.status).toBe('found')
    expect(s.firstTry).toBe(1)
    expect(s.lastTap).toEqual({ iso2: currentTarget(s).iso2, correct: true })
  })
  it('un toque equivocado deja intentar otra vez y ya no cuenta como primer intento', () => {
    let s = createFind(targets)
    const bad = other(currentTarget(s).iso2)
    s = findReducer(s, { type: 'tap', iso2: bad.iso2 })
    expect(s.status).toBe('asking')
    expect(s.misses).toEqual([bad.iso2])
    expect(s.lastTap).toEqual({ iso2: bad.iso2, correct: false })
    s = findReducer(s, { type: 'tap', iso2: currentTarget(s).iso2 })
    expect(s.status).toBe('found')
    expect(s.firstTry).toBe(0)
  })
  it('tocar dos veces el mismo país equivocado cuenta una sola vez', () => {
    let s = createFind(targets)
    const bad = other(currentTarget(s).iso2)
    s = findReducer(s, { type: 'tap', iso2: bad.iso2 })
    s = findReducer(s, { type: 'tap', iso2: bad.iso2 })
    expect(s.misses).toHaveLength(1)
    expect(s.status).toBe('asking')
  })
  it('tras dos países equivocados distintos se muestra la respuesta sin sumar punto', () => {
    let s = createFind(targets)
    const wrong = countries.filter((c) => c.iso2 !== currentTarget(s).iso2).slice(0, MAX_MISSES)
    for (const w of wrong) s = findReducer(s, { type: 'tap', iso2: w.iso2 })
    expect(s.status).toBe('revealed')
    expect(s.lastTap).toEqual({ iso2: currentTarget(s).iso2, correct: true })
    expect(s.firstTry).toBe(0)
    // Ya no acepta más toques.
    expect(findReducer(s, { type: 'tap', iso2: wrong[0].iso2 })).toBe(s)
  })
  it('avanza solo cuando ya se resolvió y termina tras la última', () => {
    let s = createFind(targets)
    expect(findReducer(s, { type: 'next' })).toBe(s)
    for (let i = 0; i < targets.length; i++) {
      s = findReducer(s, { type: 'tap', iso2: currentTarget(s).iso2 })
      s = findReducer(s, { type: 'next' })
    }
    expect(s.status).toBe('finished')
    expect(s.firstTry).toBe(targets.length)
  })
  it('al pasar a la siguiente pregunta se limpian los toques', () => {
    let s = createFind(targets)
    s = findReducer(s, { type: 'tap', iso2: other(currentTarget(s).iso2).iso2 })
    s = findReducer(s, { type: 'tap', iso2: currentTarget(s).iso2 })
    s = findReducer(s, { type: 'next' })
    expect(s.misses).toEqual([])
    expect(s.lastTap).toBeNull()
    expect(s.index).toBe(1)
  })
})
