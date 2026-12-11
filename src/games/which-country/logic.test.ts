import { describe, expect, it } from 'vitest'
import { countries } from '../../data/countries.ts'
import { seededRng } from '../shared/random.ts'
import { starsFromRatio } from '../shared/stars.ts'
import { LEVEL_IDS } from '../shared/types.ts'
import { buildRounds, createGame, currentRound, gameReducer, OPTION_COUNT, pickDistractors, ROUNDS, similarity } from './logic.ts'

const by = (iso2: string) => countries.find((c) => c.iso2 === iso2)!

describe('buildRounds', () => {
  it('arma 8 preguntas sin repetir respuesta, con la cantidad de opciones del nivel', () => {
    for (const level of LEVEL_IDS) {
      const rounds = buildRounds({ level, continent: null }, countries, seededRng(7))
      expect(rounds).toHaveLength(ROUNDS)
      expect(new Set(rounds.map((r) => r.answer.iso2)).size).toBe(ROUNDS)
      for (const r of rounds) {
        expect(r.options).toHaveLength(OPTION_COUNT[level])
        expect(new Set(r.options.map((o) => o.iso2)).size).toBe(OPTION_COUNT[level])
        expect(r.options.some((o) => o.iso2 === r.answer.iso2)).toBe(true)
      }
    }
  })
  it('con un continente elegido, todas las respuestas son de ese continente', () => {
    const rounds = buildRounds({ level: 'medio', continent: 'oceania' }, countries, seededRng(3))
    expect(rounds).toHaveLength(ROUNDS)
    expect(rounds.every((r) => r.answer.continent === 'oceania')).toBe(true)
    // En nivel medio los distractores salen del mismo continente.
    expect(rounds.every((r) => r.options.every((o) => o.continent === 'oceania'))).toBe(true)
  })
  it('en nivel fácil los distractores son de otros continentes', () => {
    const rounds = buildRounds({ level: 'facil', continent: 'asia' }, countries, seededRng(5))
    for (const r of rounds) {
      for (const o of r.options) if (o.iso2 !== r.answer.iso2) expect(o.continent).not.toBe('asia')
    }
  })
  it('en nivel difícil los distractores se parecen más que al azar', () => {
    const rng = seededRng(11)
    const answer = by('FR')
    let hard = 0
    let medium = 0
    for (let i = 0; i < 30; i++) {
      hard += pickDistractors('dificil', answer, countries, countries, rng).reduce((s, c) => s + similarity(c, answer), 0)
      medium += pickDistractors('medio', answer, countries, countries, rng).reduce((s, c) => s + similarity(c, answer), 0)
    }
    expect(hard).toBeGreaterThan(medium)
  })
  it('es repetible con la misma semilla', () => {
    const a = buildRounds({ level: 'medio', continent: null }, countries, seededRng(42)).map((r) => r.answer.iso2)
    const b = buildRounds({ level: 'medio', continent: null }, countries, seededRng(42)).map((r) => r.answer.iso2)
    expect(a).toEqual(b)
  })
  it('un continente con pocos países completa las opciones con otros', () => {
    const tiny = countries.filter((c) => c.continent === 'oceania').slice(0, 2)
    const all = [...tiny, ...countries.filter((c) => c.continent === 'europa').slice(0, 5)]
    const rounds = buildRounds({ level: 'dificil', continent: 'oceania' }, all, seededRng(1))
    expect(rounds).toHaveLength(2)
    for (const r of rounds) expect(new Set(r.options.map((o) => o.iso2)).size).toBe(4)
  })
})

describe('gameReducer', () => {
  const rounds = buildRounds({ level: 'medio', continent: null }, countries, seededRng(9), 2)
  const wrongOf = (state: ReturnType<typeof createGame>) => currentRound(state).options.find((o) => o.iso2 !== currentRound(state).answer.iso2)!

  it('acertar a la primera suma un punto', () => {
    let s = createGame(rounds)
    s = gameReducer(s, { type: 'choose', iso2: currentRound(s).answer.iso2 })
    expect(s.status).toBe('answered')
    expect(s.firstTry).toBe(1)
  })
  it('equivocarse desactiva esa opción y deja intentar de nuevo sin quitar nada', () => {
    let s = createGame(rounds)
    const bad = wrongOf(s)
    s = gameReducer(s, { type: 'choose', iso2: bad.iso2 })
    expect(s.status).toBe('asking')
    expect(s.wrong).toEqual([bad.iso2])
    // Tocar de nuevo la misma opción equivocada no cambia nada.
    expect(gameReducer(s, { type: 'choose', iso2: bad.iso2 })).toBe(s)
    s = gameReducer(s, { type: 'choose', iso2: currentRound(s).answer.iso2 })
    expect(s.status).toBe('answered')
    expect(s.firstTry).toBe(0)
  })
  it('no avanza hasta acertar y termina tras la última pregunta', () => {
    let s = createGame(rounds)
    expect(gameReducer(s, { type: 'next' })).toBe(s)
    s = gameReducer(s, { type: 'choose', iso2: currentRound(s).answer.iso2 })
    s = gameReducer(s, { type: 'next' })
    expect(s.index).toBe(1)
    expect(s.wrong).toEqual([])
    expect(s.status).toBe('asking')
    s = gameReducer(s, { type: 'choose', iso2: currentRound(s).answer.iso2 })
    s = gameReducer(s, { type: 'next' })
    expect(s.status).toBe('finished')
    expect(s.firstTry).toBe(2)
  })
  it('después de acertar no acepta más respuestas', () => {
    let s = createGame(rounds)
    s = gameReducer(s, { type: 'choose', iso2: currentRound(s).answer.iso2 })
    expect(gameReducer(s, { type: 'choose', iso2: wrongOf(s).iso2 })).toBe(s)
  })
})

describe('starsFromRatio', () => {
  it('siempre da al menos una estrella', () => {
    expect(starsFromRatio(0)).toBe(1)
    expect(starsFromRatio(0.6)).toBe(2)
    expect(starsFromRatio(0.85)).toBe(3)
    expect(starsFromRatio(1)).toBe(3)
  })
})
