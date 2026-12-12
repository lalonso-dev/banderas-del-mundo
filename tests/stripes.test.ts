import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import { describe, expect, it } from 'vitest'
import { COLORING_EXCLUDE } from '../scripts/data/coloring-exclude.ts'
import { hexToName } from '../scripts/lib/colors.ts'
import { extractStripes, rectsOf, toColoringFlag } from '../scripts/lib/stripes.ts'
import type { ColoringFlag } from '../src/types/coloring.ts'
import type { Country } from '../src/types/country.ts'

const ROOT = resolve(import.meta.dirname, '..')
const countries = JSON.parse(readFileSync(resolve(ROOT, 'src/data/countries.json'), 'utf8')) as Country[]
const flags = JSON.parse(readFileSync(resolve(ROOT, 'src/data/coloring-flags.json'), 'utf8')) as ColoringFlag[]
const svgOf = (iso2: string) => readFileSync(resolve(ROOT, `public/flags/4x3/${iso2.toLowerCase()}.svg`), 'utf8')

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">${body}</svg>`

describe('rectsOf', () => {
  it('lee rectángulos con ejes, también varios en un solo trazado', () => {
    expect(rectsOf('M0 0h640v160H0z')).toEqual([{ x: 0, y: 0, w: 640, h: 160 }])
    expect(rectsOf('M0 0h640v160H0zm0 320h640v160H0z')).toHaveLength(2)
    expect(rectsOf('M212.9 0h214v480h-214z')).toEqual([{ x: 212.9, y: 0, w: 214, h: 480 }])
  })
  it('rechaza curvas, diagonales y figuras que no son rectángulos', () => {
    expect(rectsOf('M0 0l640 480H0z')).toBeNull()
    expect(rectsOf('M0 0c10 10 20 20 30 30z')).toBeNull()
  })
})

describe('extractStripes', () => {
  it('lee tres franjas horizontales', () => {
    const flag = extractStripes(
      svg('<path fill="#f00" d="M0 0h640v160H0z"/><path fill="#fff" d="M0 160h640v160H0z"/><path fill="#00f" d="M0 320h640v160H0z"/>'),
    )
    expect(flag?.orientation).toBe('horizontal')
    expect(flag?.bands.map((b) => b.hex)).toEqual(['#ff0000', '#ffffff', '#0000ff'])
  })
  it('respeta el orden de pintura cuando un fondo queda debajo de las franjas', () => {
    const flag = extractStripes(
      svg('<path fill="#fff" d="M0 0h640v480H0z"/><path fill="#009246" d="M0 0h213.3v480H0z"/><path fill="#ce2b37" d="M426.7 0H640v480H426.7z"/>'),
    )
    expect(flag?.orientation).toBe('vertical')
    expect(flag?.bands.map((b) => b.hex)).toEqual(['#009246', '#ffffff', '#ce2b37'])
  })
  it('descarta banderas con escudos, triángulos, círculos o transformaciones', () => {
    expect(extractStripes(svg('<path fill="#f00" d="M0 0h640v240H0z"/><circle fill="#fff" cx="320" cy="240" r="50"/>'))).toBeNull()
    expect(extractStripes(svg('<path fill="#f00" d="M0 0h640v240H0z"/><path fill="#fff" d="M0 0l320 240L0 480z"/>'))).toBeNull()
    expect(extractStripes(svg('<g transform="scale(2)"><path fill="#f00" d="M0 0h640v240H0z"/><path fill="#fff" d="M0 240h640v240H0z"/></g>'))).toBeNull()
  })
  it('descarta lo que deja huecos o mezcla franjas horizontales y verticales', () => {
    expect(extractStripes(svg('<path fill="#f00" d="M0 0h640v100H0z"/><path fill="#fff" d="M0 300h640v180H0z"/>'))).toBeNull()
    expect(extractStripes(svg('<path fill="#f00" d="M0 0h640v240H0z"/><path fill="#fff" d="M0 240h320v240H0z"/>'))).toBeNull()
  })
})

describe('toColoringFlag', () => {
  const stripes = (hexes: string[], orientation: 'horizontal' | 'vertical' = 'horizontal') => ({
    orientation,
    bands: hexes.map((hex, i) => ({ hex, from: i / hexes.length, to: (i + 1) / hexes.length })),
  })
  it('junta franjas vecinas del mismo color y descarta si queda una sola', () => {
    expect(toColoringFlag('XX', stripes(['#ff0000', '#ff0000']))).toBeNull()
    expect(toColoringFlag('XX', stripes(['#ff0000', '#e00000', '#ffffff']))?.bands).toHaveLength(2)
  })
  it('descarta franjas muy delgadas y banderas de demasiadas franjas', () => {
    const thin = { orientation: 'horizontal' as const, bands: [{ hex: '#ff0000', from: 0, to: 0.9 }, { hex: '#ffffff', from: 0.9, to: 1 }] }
    expect(toColoringFlag('XX', thin)).toBeNull()
    expect(toColoringFlag('XX', stripes(['#ff0000', '#ffffff', '#0000ff', '#00ff00', '#ffff00', '#000000']))).toBeNull()
  })
})

describe('banderas para colorear (src/data/coloring-flags.json)', () => {
  it('hay al menos 20 y todas son países del conjunto, sin repetir ni excluidas', () => {
    expect(flags.length).toBeGreaterThanOrEqual(20)
    const iso = flags.map((f) => f.iso2)
    expect(new Set(iso).size).toBe(iso.length)
    for (const f of flags) {
      expect(countries.some((c) => c.iso2 === f.iso2)).toBe(true)
      expect(f.iso2 in COLORING_EXCLUDE).toBe(false)
    }
  })
  it('las franjas cubren la bandera de principio a fin sin huecos y sin vecinas del mismo color', () => {
    for (const f of flags) {
      expect(f.bands[0].from).toBe(0)
      expect(f.bands[f.bands.length - 1].to).toBe(1)
      f.bands.forEach((b, i) => {
        expect(b.to).toBeGreaterThan(b.from)
        if (i > 0) {
          expect(b.from).toBe(f.bands[i - 1].to)
          expect(b.color).not.toBe(f.bands[i - 1].color)
        }
      })
    }
  })
  // Verificación contra la bandera real: se dibuja el SVG original y en cada franja el color
  // que se ve en pantalla tiene que llamarse igual que el que el juego espera.
  it('cada franja tiene en la bandera real el color con el nombre que usa el juego', () => {
    const WIDTH = 160
    const HEIGHT = 120
    for (const f of flags) {
      const image = new Resvg(svgOf(f.iso2), { fitTo: { mode: 'width', value: WIDTH }, font: { loadSystemFonts: false } }).render()
      const px = image.pixels
      const nameAt = (x: number, y: number) => {
        const i = (y * WIDTH + x) * 4
        const hex = '#' + [px[i], px[i + 1], px[i + 2]].map((n) => n.toString(16).padStart(2, '0')).join('')
        return hexToName(hex)
      }
      expect(image.height).toBe(HEIGHT)
      const horizontal = f.orientation === 'horizontal'
      const span = horizontal ? HEIGHT : WIDTH
      for (const band of f.bands) {
        // Se mide en el centro de la franja, lejos de los bordes suavizados.
        const mid = Math.floor(((band.from + band.to) / 2) * span)
        const x = horizontal ? Math.floor(WIDTH / 2) : mid
        const y = horizontal ? mid : Math.floor(HEIGHT / 2)
        expect(nameAt(x, y), `${f.iso2} franja ${band.from}-${band.to}`).toBe(band.color)
      }
    }
  })
})
