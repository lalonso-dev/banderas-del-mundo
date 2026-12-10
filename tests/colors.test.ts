import { describe, expect, it } from 'vitest'
import { extractFills, hexToName, parseColor } from '../scripts/lib/colors.ts'
import { analyzeColoring, analyzeFlag } from '../scripts/lib/flags.ts'

describe('parseColor', () => {
  it('normaliza hex corto y largo a #rrggbb en minúsculas', () => {
    expect(parseColor('#FFF')).toBe('#ffffff')
    expect(parseColor('#BC002D')).toBe('#bc002d')
  })
  it('entiende rgb() y nombres CSS', () => {
    expect(parseColor('rgb(255, 0, 0)')).toBe('#ff0000')
    expect(parseColor('gold')).toBe('#ffd700')
  })
  it('descarta none, currentColor, url() y basura', () => {
    for (const v of ['none', 'currentColor', 'url(#a)', '', null, undefined, 'bogus']) {
      expect(parseColor(v)).toBeNull()
    }
  })
})

describe('hexToName', () => {
  const cases: [string, string][] = [
    ['#ffffff', 'blanco'],
    ['#f7fcff', 'blanco'],
    ['#000001', 'negro'],
    ['#808080', 'gris'],
    ['#ce1126', 'rojo'],
    ['#aa151b', 'rojo'],
    ['#8a1538', 'rojo'],
    ['#006847', 'verde'],
    ['#75aadb', 'celeste'],
    ['#00205b', 'azul'],
    ['#ffce00', 'amarillo'],
    ['#ff8200', 'naranja'],
    ['#7b4a2a', 'café'],
    ['#f48fb1', 'rosa'],
    ['#6a1b9a', 'morado'],
  ]
  it.each(cases)('%s se llama %s', (hex, name) => {
    expect(hexToName(hex)).toBe(name)
  })
})

describe('extractFills', () => {
  it('cuenta fill, stroke y stop-color declarados, también en style', () => {
    const svg = `<svg viewBox="0 0 4 3">
      <g fill="#fff"><path d="M0 0h1v1z"/></g>
      <path fill="#BC002D" d="M0 0"/>
      <path style="fill:#bc002d;stroke-width:1" d="M0 0"/>
      <path fill="none" stroke="red" d="M0 0"/>
      <path fill="url(#grad)" d="M0 0"/>
    </svg>`
    const fills = extractFills(svg)
    expect(fills.get('#ffffff')).toBe(1)
    expect(fills.get('#bc002d')).toBe(2)
    expect(fills.get('#ff0000')).toBe(1)
    expect(fills.size).toBe(3)
  })
})

describe('analyzeColoring', () => {
  it('marca como simple una bandera de franjas', () => {
    const svg = `<svg viewBox="0 0 640 480"><path fill="#f00" d="M0 0h640v240H0z"/><path fill="#fff" d="M0 240h640v240H0z"/></svg>`
    expect(analyzeColoring(svg)).toEqual({ simple: true, zones: 2 })
  })
  it('no marca como simple una bandera con <use> o con líneas como relleno', () => {
    expect(analyzeColoring('<svg><defs><path id="a" d="M0 0"/></defs><use href="#a"/></svg>').simple).toBe(false)
    expect(analyzeColoring('<svg><path fill="none" stroke="#fff" d="M0 0h9"/></svg>').simple).toBe(false)
  })
  it('no cuenta como zonas lo que está dentro de defs o clipPath', () => {
    const svg = `<svg><defs><clipPath id="c"><path d="M0 0h9v9z"/></clipPath></defs><path fill="#000" d="M0 0h9v9z"/></svg>`
    expect(analyzeColoring(svg).zones).toBe(1)
  })
})

describe('analyzeFlag (mide el área real renderizada)', () => {
  it('pesa los colores por área, no por número de elementos', () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <path fill="#fff" d="M0 0h640v480H0z"/>
      <circle cx="320" cy="240" r="120" fill="#bc002d"/>
    </svg>`
    const { colors } = analyzeFlag(svg)
    expect(colors.map((c) => c.name)).toEqual(['blanco', 'rojo'])
    expect(colors[0].weight).toBeCloseTo(0.853, 1)
    expect(colors[1].weight).toBeCloseTo(0.147, 1)
    expect(colors[1].hex).toBe('#bc002d')
  })
})
