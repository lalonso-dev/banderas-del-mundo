import type { ColorBand, ColoringFlag } from '../../src/types/coloring.ts'
import { hexToName } from './colors.ts'

/** Una franja de la bandera: de `from` a `to` en el eje que corresponda (0 a 1) y su color. */
export interface Band {
  hex: string
  from: number
  to: number
}

export interface StripeFlag {
  /** horizontal: franjas apiladas de arriba abajo; vertical: de izquierda a derecha. */
  orientation: 'horizontal' | 'vertical'
  bands: Band[]
}

interface Rect {
  x: number
  y: number
  w: number
  h: number
  hex: string
}

const PATH = /<path\b([^>]*)>/gi
const NUMBER = /-?\d*\.?\d+(?:e-?\d+)?/gi

/** Lee un trazado hecho solo de rectángulos con ejes (`M0 0h640v160H0z`). Devuelve null si trae otra forma. */
export function rectsOf(d: string): Omit<Rect, 'hex'>[] | null {
  const rects: Omit<Rect, 'hex'>[] = []
  for (const sub of d.split(/[zZ]/)) {
    const text = sub.trim()
    if (!text) continue
    const tokens = [...text.matchAll(/([MmHhVv])([^MmHhVv]*)/g)]
    if (tokens.length === 0 || tokens.map((t) => t[0]).join('') !== text.replace(/\s+/g, ' ').replace(/\s?([MmHhVv])/g, '$1').trim() && false) return null
    let x = 0
    let y = 0
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    let started = false
    for (const [, cmd, args] of tokens) {
      const nums = (args.match(NUMBER) ?? []).map(Number)
      if (nums.length !== 1 && !(cmd === 'M' || cmd === 'm')) return null
      if (cmd === 'M' || cmd === 'm') {
        if (nums.length !== 2 || started) return null
        x = cmd === 'M' ? nums[0] : x + nums[0]
        y = cmd === 'M' ? nums[1] : y + nums[1]
        started = true
      } else if (cmd === 'H') x = nums[0]
      else if (cmd === 'h') x += nums[0]
      else if (cmd === 'V') y = nums[0]
      else y += nums[0]
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
    if (!started || maxX <= minX || maxY <= minY) return null
    rects.push({ x: round(minX), y: round(minY), w: round(maxX - minX), h: round(maxY - minY) })
  }
  return rects.length > 0 ? rects : null
}

const EPS = 1

const NAMED: Record<string, string> = { gold: '#ffd700', red: '#ff0000', white: '#ffffff', black: '#000000', blue: '#0000ff', green: '#008000' }

function normalizeFill(fill: string | undefined): string | null {
  if (!fill) return null
  if (fill.startsWith('#')) return fill.length === 4 ? `#${[...fill.slice(1)].map((c) => c + c).join('')}`.toLowerCase() : fill.toLowerCase()
  return NAMED[fill.toLowerCase()] ?? null
}

/**
 * Si la bandera es solo franjas completas (todas de lado a lado), devuelve sus franjas de principio a fin.
 * Los rectángulos pueden encimarse (un fondo y franjas encima): gana el que se pinta al final, como en el SVG.
 * Cualquier otra forma (escudos, cruces, triángulos, transformaciones) devuelve null.
 */
export function extractStripes(svg: string): StripeFlag | null {
  const view = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)
  if (!view) return null
  const W = Number(view[1])
  const H = Number(view[2])
  // Solo <svg>, <g> sin transformaciones y <path> con fill: nada de defs, clip, use ni formas sueltas.
  if (/<(?!\/?(?:svg|g|path)\b)[a-z]/i.test(svg.replace(/<\?xml[^>]*>/, ''))) return null
  if (/\stransform=|\sclip-path=|\smask=|\sstroke="(?!none)/i.test(svg)) return null
  const rects: Rect[] = []
  for (const m of svg.matchAll(PATH)) {
    const attrs = m[1]
    const hex = normalizeFill(attrs.match(/\sfill="([^"]*)"/)?.[1])
    const d = attrs.match(/\sd="([^"]*)"/)?.[1]
    if (!hex || !d) return null
    const parts = rectsOf(d)
    if (!parts) return null
    for (const r of parts) rects.push({ ...r, hex })
  }
  if (rects.length < 2) return null

  const horizontal = rects.every((r) => Math.abs(r.w - W) < EPS)
  const vertical = rects.every((r) => Math.abs(r.h - H) < EPS)
  if (horizontal === vertical) return null
  const span = horizontal ? H : W
  const interval = (r: Rect): [number, number] => (horizontal ? [r.y, r.y + r.h] : [r.x, r.x + r.w])

  // Barrido en una dimensión: cada tramo toma el color del último rectángulo que lo cubre.
  const cuts = [...new Set(rects.flatMap((r) => interval(r)).map((n) => Math.round(n / EPS) * EPS))].sort((a, b) => a - b)
  const bands: Band[] = []
  for (let i = 0; i + 1 < cuts.length; i++) {
    const mid = (cuts[i] + cuts[i + 1]) / 2
    const top = [...rects].reverse().find((r) => {
      const [from, to] = interval(r)
      return from <= mid && mid <= to
    })
    if (!top) return null
    const last = bands[bands.length - 1]
    if (last && last.hex === top.hex) last.to = cuts[i + 1] / span
    else bands.push({ hex: top.hex, from: cuts[i] / span, to: cuts[i + 1] / span })
  }
  if (bands.length < 2 || Math.abs(bands[0].from) > 0.01 || Math.abs(bands[bands.length - 1].to - 1) > 0.01) return null
  bands[0].from = 0
  bands[bands.length - 1].to = 1
  for (let i = 1; i < bands.length; i++) bands[i].from = bands[i - 1].to
  for (const b of bands) {
    b.from = round(b.from)
    b.to = round(b.to)
  }
  return { orientation: horizontal ? 'horizontal' : 'vertical', bands }
}

const round = (n: number): number => Math.round(n * 10000) / 10000

/** Franja más angosta que se acepta: debajo de esto es difícil de tocar y de ver. */
export const MIN_BAND = 0.15
export const MAX_BANDS = 5

/**
 * Pasa las franjas a colores con nombre. Descarta la bandera si no sirve para colorear:
 * franjas muy delgadas, demasiadas, o dos vecinas que el niño vería del mismo color.
 */
export function toColoringFlag(iso2: string, flag: StripeFlag): ColoringFlag | null {
  const bands: ColorBand[] = []
  for (const b of flag.bands) {
    const color = hexToName(b.hex)
    const last = bands[bands.length - 1]
    if (last?.color === color) last.to = b.to
    else bands.push({ color, from: b.from, to: b.to })
  }
  if (bands.length < 2 || bands.length > MAX_BANDS) return null
  if (bands.some((b) => b.to - b.from < MIN_BAND)) return null
  return { iso2, orientation: flag.orientation, bands }
}
