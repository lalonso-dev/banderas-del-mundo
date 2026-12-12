import { describe, expect, it } from 'vitest'
import { countries } from '../../data/countries.ts'
import { seededRng } from '../../games/shared/random.ts'
import { discoveredCount, isResetAnswerCorrect, makeResetProblem, stampsByContinent, totalStars } from './logic.ts'

describe('totalStars', () => {
  it('suma las estrellas de todos los juegos', () => {
    expect(totalStars({ a: 3, b: 2, c: 1 })).toBe(6)
  })
  it('da cero sin juegos', () => {
    expect(totalStars({})).toBe(0)
  })
})

describe('stampsByContinent', () => {
  it('reparte los 195 países en los seis continentes', () => {
    const groups = stampsByContinent(countries, [])
    expect(groups).toHaveLength(6)
    expect(groups.reduce((n, g) => n + g.countries.length, 0)).toBe(195)
    expect(groups.every((g) => g.found === 0)).toBe(true)
  })

  it('cuenta los países descubiertos por continente', () => {
    const groups = stampsByContinent(countries, ['MX', 'FR', 'DE', 'BR'])
    const by = Object.fromEntries(groups.map((g) => [g.continent, g.found]))
    expect(by.norteamerica).toBe(1)
    expect(by.europa).toBe(2)
    expect(by.sudamerica).toBe(1)
    expect(by.asia).toBe(0)
  })

  it('ignora códigos que no existen y repetidos', () => {
    const groups = stampsByContinent(countries, ['MX', 'MX', 'ZZ'])
    expect(groups.reduce((n, g) => n + g.found, 0)).toBe(1)
    expect(discoveredCount(countries, ['MX', 'MX', 'ZZ'])).toBe(1)
  })
})

describe('makeResetProblem', () => {
  it('nunca da un resultado negativo ni fuera de rango', () => {
    for (let seed = 0; seed < 500; seed++) {
      const p = makeResetProblem(seededRng(seed))
      expect(p.answer).toBeGreaterThan(0)
      expect(p.answer).toBeLessThan(200)
      expect(p.answer).toBe(p.op === '+' ? p.a + p.b : p.a - p.b)
    }
  })

  it('produce sumas y restas', () => {
    const ops = new Set(Array.from({ length: 50 }, (_, i) => makeResetProblem(seededRng(i)).op))
    expect(ops).toEqual(new Set(['+', '-']))
  })
})

describe('isResetAnswerCorrect', () => {
  const p = { a: 40, b: 25, op: '+' as const, answer: 65 }
  it('acepta la respuesta correcta con espacios', () => {
    expect(isResetAnswerCorrect(p, '65')).toBe(true)
    expect(isResetAnswerCorrect(p, ' 65 ')).toBe(true)
  })
  it('rechaza respuestas equivocadas, vacías o con otros caracteres', () => {
    expect(isResetAnswerCorrect(p, '64')).toBe(false)
    expect(isResetAnswerCorrect(p, '')).toBe(false)
    expect(isResetAnswerCorrect(p, '65abc')).toBe(false)
    expect(isResetAnswerCorrect(p, '-65')).toBe(false)
  })
})
