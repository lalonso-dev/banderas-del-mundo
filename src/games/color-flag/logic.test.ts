import { describe, expect, it } from 'vitest'
import { coloringFlags } from '../../data/coloringFlags.ts'
import { countries } from '../../data/countries.ts'
import { seededRng } from '../shared/random.ts'
import { LEVEL_IDS } from '../shared/types.ts'
import {
  allPainted,
  buildPalette,
  buildRounds,
  colorReducer,
  createColor,
  currentRound,
  flagColors,
  isLast,
  LEVELS,
  wrongBands,
  type ColorState,
} from './logic.ts'

const rounds = (level: 'facil' | 'medio' | 'dificil' = 'facil', continent: 'europa' | 'oceania' | null = null) =>
  buildRounds({ level, continent }, coloringFlags, countries, seededRng(7))

const start = (level: 'facil' | 'medio' | 'dificil' = 'facil') => createColor(rounds(level).rounds)

const paintCorrectly = (state: ColorState): ColorState => {
  let s = state
  currentRound(s).flag.bands.forEach((b, band) => {
    s = colorReducer(s, { type: 'paint', band, color: b.color })
  })
  return s
}

describe('buildRounds', () => {
  it('arma 3 banderas distintas por nivel con las franjas que le tocan', () => {
    for (const level of LEVEL_IDS) {
      const { rounds: list } = rounds(level)
      expect(list).toHaveLength(LEVELS[level].rounds)
      expect(new Set(list.map((r) => r.flag.iso2)).size).toBe(list.length)
      for (const r of list) {
        expect(r.flag.bands.length).toBeGreaterThanOrEqual(LEVELS[level].bands[0])
        expect(r.flag.bands.length).toBeLessThanOrEqual(LEVELS[level].bands[1])
        expect(r.country.iso2).toBe(r.flag.iso2)
      }
    }
  })
  it('respeta el continente cuando alcanzan las banderas', () => {
    const { rounds: list, toppedUp } = rounds('dificil', 'europa')
    expect(toppedUp).toBe(false)
    expect(list.every((r) => r.country.continent === 'europa')).toBe(true)
  })
  it('si el continente no tiene banderas de franjas, completa con otras y lo avisa', () => {
    const { rounds: list, toppedUp } = rounds('facil', 'oceania')
    expect(toppedUp).toBe(true)
    expect(list).toHaveLength(3)
  })
  it('es repetible con la misma semilla', () => {
    expect(rounds('medio')).toEqual(rounds('medio'))
  })
})

describe('buildPalette', () => {
  const flag = coloringFlags.find((f) => f.iso2 === 'FR')!
  it('en fácil ofrece solo los colores de la bandera', () => {
    expect(buildPalette(flag, 0, seededRng(1)).slice().sort()).toEqual(flagColors(flag).slice().sort())
  })
  it('en medio y difícil agrega colores de relleno sin repetir', () => {
    for (const size of [6, 8]) {
      const palette = buildPalette(flag, size, seededRng(2))
      expect(palette).toHaveLength(size)
      expect(new Set(palette).size).toBe(size)
      for (const c of flagColors(flag)) expect(palette).toContain(c)
    }
  })
})

describe('colorReducer', () => {
  it('pinta una franja y reemplaza el color si se vuelve a pintar', () => {
    let s = start()
    const palette = currentRound(s).palette
    s = colorReducer(s, { type: 'paint', band: 0, color: palette[0] })
    s = colorReducer(s, { type: 'paint', band: 0, color: palette[1] })
    expect(s.painted[0]).toBe(palette[1])
  })
  it('ignora colores que no están en la paleta y franjas que no existen', () => {
    const s = start()
    const outside = (['rojo', 'azul', 'verde', 'amarillo', 'negro', 'blanco', 'naranja', 'celeste', 'morado', 'rosa', 'café', 'gris'] as const).find(
      (c) => !currentRound(s).palette.includes(c),
    )!
    expect(colorReducer(s, { type: 'paint', band: 0, color: outside })).toBe(s)
    expect(colorReducer(s, { type: 'paint', band: 99, color: currentRound(s).palette[0] })).toBe(s)
  })
  it('no revisa hasta que todas las franjas tengan color', () => {
    let s = start()
    s = colorReducer(s, { type: 'paint', band: 0, color: currentRound(s).flag.bands[0].color })
    expect(allPainted(s)).toBe(false)
    expect(colorReducer(s, { type: 'check' })).toBe(s)
  })
  it('una bandera bien pintada a la primera suma un punto', () => {
    let s = paintCorrectly(start())
    s = colorReducer(s, { type: 'check' })
    expect(s.status).toBe('solved')
    expect(s.score).toBe(1)
  })
  it('si hay franjas equivocadas las marca para revisar sin terminar, y vuelve a pintar las quita de la lista', () => {
    let s = start()
    const flag = currentRound(s).flag
    const palette = currentRound(s).palette
    // Se pinta todo mal a propósito: cada franja con un color distinto al suyo, si lo hay.
    flag.bands.forEach((b, band) => {
      const other = palette.find((c) => c !== b.color) ?? b.color
      s = colorReducer(s, { type: 'paint', band, color: other })
    })
    const expected = wrongBands(flag, s.painted)
    expect(expected.length).toBeGreaterThan(0)
    s = colorReducer(s, { type: 'check' })
    expect(s.status).toBe('painting')
    expect(s.review).toEqual(expected)
    expect(s.failedChecks).toBe(1)
    s = colorReducer(s, { type: 'paint', band: expected[0], color: flag.bands[expected[0]].color })
    expect(s.review).not.toContain(expected[0])
  })
  it('corregir después de una revisión fallida vale medio punto', () => {
    let s = start()
    const flag = currentRound(s).flag
    const palette = currentRound(s).palette
    flag.bands.forEach((b, band) => {
      s = colorReducer(s, { type: 'paint', band, color: palette.find((c) => c !== b.color) ?? b.color })
    })
    s = colorReducer(s, { type: 'check' })
    s = paintCorrectly(s)
    s = colorReducer(s, { type: 'check' })
    expect(s.status).toBe('solved')
    expect(s.score).toBe(0.5)
  })
  it('mirar el modelo también baja el punto a la mitad', () => {
    let s = start('dificil')
    s = colorReducer(s, { type: 'peek' })
    s = paintCorrectly(s)
    s = colorReducer(s, { type: 'check' })
    expect(s.score).toBe(0.5)
  })
  it('avanza solo cuando está resuelta, limpia el tablero y termina en la última', () => {
    let s = start()
    expect(colorReducer(s, { type: 'next' })).toBe(s)
    while (!isLast(s)) {
      s = colorReducer(colorReducer(paintCorrectly(s), { type: 'check' }), { type: 'next' })
      expect(s.painted.every((c) => c === null)).toBe(true)
      expect(s.failedChecks).toBe(0)
      expect(s.peeked).toBe(false)
    }
    s = colorReducer(paintCorrectly(s), { type: 'check' })
    expect(colorReducer(s, { type: 'next' })).toBe(s)
    expect(s.score).toBe(3)
  })
})
