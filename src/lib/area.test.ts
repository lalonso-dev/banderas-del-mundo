import { describe, expect, it } from 'vitest'
import { compareAreaWithMexico, describeAreaComparison } from './area.ts'

describe('compareAreaWithMexico', () => {
  it('reconoce a México', () => {
    expect(compareAreaWithMexico(1_964_375, 'MX')).toEqual({ kind: 'same-country' })
  })
  it('detecta tamaños parecidos', () => {
    expect(compareAreaWithMexico(2_000_000, 'XX')).toEqual({ kind: 'similar' })
  })
  it('países más grandes', () => {
    const russia = compareAreaWithMexico(17_098_246, 'RU')
    expect(russia).toEqual({ kind: 'bigger', times: 8.7 })
    expect(describeAreaComparison(russia)).toBe('Es 8.7 veces más grande que México.')
  })
  it('países más pequeños se dicen al revés', () => {
    const c = compareAreaWithMexico(21, 'VA')
    expect(c.kind).toBe('smaller')
    expect(describeAreaComparison(c)).toMatch(/^México es .* veces más grande que este país\.$/)
  })
  it('redondea a entero cuando son muchas veces', () => {
    expect(compareAreaWithMexico(9_000, 'XX')).toEqual({ kind: 'smaller', times: 218 })
  })
})
