import type { ColorName } from '../../src/types/country.ts'

const NAMED_COLORS: Record<string, string> = {
  white: '#ffffff',
  black: '#000000',
  red: '#ff0000',
  green: '#008000',
  blue: '#0000ff',
  yellow: '#ffff00',
  orange: '#ffa500',
  gold: '#ffd700',
  gray: '#808080',
  grey: '#808080',
  silver: '#c0c0c0',
  purple: '#800080',
  brown: '#a52a2a',
  pink: '#ffc0cb',
  navy: '#000080',
  maroon: '#800000',
  lime: '#00ff00',
  cyan: '#00ffff',
  aqua: '#00ffff',
  teal: '#008080',
  olive: '#808000',
}

const hex2 = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')

/**
 * Normaliza un valor de color SVG a '#rrggbb' en minúsculas.
 * Devuelve null para none, currentColor, url(#...) y valores no reconocidos.
 */
export function parseColor(value: string | null | undefined): string | null {
  if (!value) return null
  const v = value.trim().toLowerCase()
  if (!v || v === 'none' || v === 'currentcolor' || v === 'transparent' || v === 'inherit') return null
  if (v.startsWith('url(')) return null
  if (v.startsWith('#')) {
    const h = v.slice(1)
    if (/^[0-9a-f]{3}$/.test(h)) return '#' + [...h].map((c) => c + c).join('')
    if (/^[0-9a-f]{6}$/.test(h)) return '#' + h
    return null
  }
  const rgb = v.match(/^rgba?\(\s*([\d.]+%?)\s*,\s*([\d.]+%?)\s*,\s*([\d.]+%?)/)
  if (rgb) {
    const ch = rgb.slice(1, 4).map((s) => (s.endsWith('%') ? (parseFloat(s) / 100) * 255 : parseFloat(s)))
    return '#' + ch.map(hex2).join('')
  }
  return NAMED_COLORS[v] ?? null
}

export interface Lab {
  L: number
  a: number
  b: number
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + hex2(r) + hex2(g) + hex2(b)
}

export function rgbToLab(r: number, g: number, b: number): Lab {
  const lin = (c: number) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  const [R, G, B] = [lin(r), lin(g), lin(b)]
  const X = (R * 0.4124564 + G * 0.3575761 + B * 0.1804375) / 0.95047
  const Y = R * 0.2126729 + G * 0.7151522 + B * 0.072175
  const Z = (R * 0.0193339 + G * 0.119192 + B * 0.9503041) / 1.08883
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const [fx, fy, fz] = [f(X), f(Y), f(Z)]
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) }
}

export function hexToLab(hex: string): Lab {
  return rgbToLab(...hexToRgb(hex))
}

export function deltaE(p: Lab, q: Lab): number {
  return Math.hypot(p.L - q.L, p.a - q.a, p.b - q.b)
}

type ChromaticName = Exclude<ColorName, 'blanco' | 'negro' | 'gris'>

/** Colores de referencia por nombre. Varias muestras por nombre cubren tonos claros y oscuros. */
const REFERENCES: Record<ChromaticName, string[]> = {
  rojo: ['#ce1126', '#e4002b', '#d21034', '#bd3d44', '#ff0000', '#c8102e', '#8a1538', '#dd0000', '#bc002d', '#da291c', '#ef2b2d'],
  naranja: ['#ff8200', '#f77f00', '#ff9933', '#ff6600', '#ffa500', '#e8731a'],
  amarillo: ['#b8a030', '#a08c2c', '#c9b037', '#ffce00', '#fcd116', '#ffd100', '#ffff00', '#fdd835', '#f1bf00', '#ffc400', '#f9d616', '#ffd700'],
  verde: ['#006a4e', '#009739', '#007a3d', '#008000', '#00a550', '#078930', '#169b62', '#00a651', '#006233', '#009a44', '#2e8b57', '#3d8e33', '#78be20', '#8dc63f', '#00ff00'],
  celeste: ['#75aadb', '#5bc2e7', '#41b6e6', '#4189dd', '#009fe3', '#74acdf', '#00a3dd', '#87ceeb'],
  azul: ['#0033a0', '#002868', '#012169', '#00205b', '#0038a8', '#0057b8', '#003893', '#0000ff', '#002395', '#0039a6', '#003580', '#10069f'],
  morado: ['#6a1b9a', '#800080', '#5e2c82', '#6a0dad', '#4b2e83', '#7b2cbf'],
  rosa: ['#f48fb1', '#ffc0cb', '#e75480', '#ff69b4', '#f9a8d4'],
  café: ['#7b4a2a', '#8b4513', '#a52a2a', '#6f4e37', '#795548', '#8b5a2b', '#a0522d', '#c68642', '#d2b48c'],
}

const REFERENCE_LABS = (Object.entries(REFERENCES) as [ChromaticName, string[]][]).flatMap(([name, hexes]) =>
  hexes.map((hex) => ({ name, lab: hexToLab(hex) })),
)

/** Nombre en español del color más cercano. Los grises se separan por luminosidad y croma. */
export function hexToName(hex: string): ColorName {
  const lab = hexToLab(hex)
  const chroma = Math.hypot(lab.a, lab.b)
  if (chroma < 14) {
    if (lab.L >= 85) return 'blanco'
    if (lab.L <= 28) return 'negro'
    return 'gris'
  }
  // Los rojos oscuros (vino, carmín) se confunden con el café: se distinguen por el matiz.
  const hue = (Math.atan2(lab.b, lab.a) * 180) / Math.PI
  if (hue >= -10 && hue < 42 && chroma >= 45 && lab.L < 62) return 'rojo'
  let best: ChromaticName = 'rojo'
  let bestD = Infinity
  for (const ref of REFERENCE_LABS) {
    const d = deltaE(lab, ref.lab)
    if (d < bestD) {
      bestD = d
      best = ref.name
    }
  }
  return best
}

const SHAPE_TAG = /<(path|rect|circle|ellipse|polygon|polyline|g|stop)\b([^>]*)>/gi

function attr(attrs: string, name: string): string | null {
  const m = attrs.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*"([^"]*)"`, 'i'))
  return m ? m[1] : null
}

function styleProp(attrs: string, prop: string): string | null {
  const style = attr(attrs, 'style')
  if (!style) return null
  const m = style.match(new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`, 'i'))
  return m ? m[1].trim() : null
}

/**
 * Extrae los colores declarados en un SVG (fill, stroke y stop-color, en atributos o style)
 * y cuántas veces aparece cada uno. No resuelve herencia ni áreas: para el peso
 * visual de cada color ver analyzeFlag().
 */
export function extractFills(svg: string): Map<string, number> {
  const counts = new Map<string, number>()
  for (const m of svg.matchAll(SHAPE_TAG)) {
    const attrs = m[2]
    for (const prop of ['fill', 'stroke', 'stop-color']) {
      const hex = parseColor(styleProp(attrs, prop) ?? attr(attrs, prop))
      if (hex) counts.set(hex, (counts.get(hex) ?? 0) + 1)
    }
  }
  return counts
}
