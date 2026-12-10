import { Resvg } from '@resvg/resvg-js'
import type { FlagColor } from '../../src/types/country.ts'
import { deltaE, extractFills, hexToLab, hexToName, rgbToLab, type Lab } from './colors.ts'

const RENDER_WIDTH = 96
/** Un color cuenta como parte de la paleta si cubre al menos esta fracción de la bandera. */
export const MIN_COLOR_SHARE = 0.04
/**
 * Los detalles pequeños (el sol de Filipinas, la estrella de Marruecos) entran si cubren al menos
 * esta fracción y además son colores vivos. Así quedan fuera los tonos apagados de los escudos.
 */
export const MIN_DETAIL_SHARE = 0.01
const MIN_DETAIL_CHROMA = 40
/** Distancia máxima (Lab) para asignar un píxel a un color declarado en el SVG. */
const SNAP_DELTA_E = 14

export interface FlagAnalysis {
  colors: FlagColor[]
  declared: Map<string, number>
  coloring: { simple: boolean; zones: number }
}

/** Fracción de área por color, medida sobre el SVG renderizado y ajustada a los fills declarados. */
export function measureColors(svg: string, declared: Map<string, number>): FlagColor[] {
  const image = new Resvg(svg, { fitTo: { mode: 'width', value: RENDER_WIDTH }, font: { loadSystemFonts: false } }).render()
  const px = image.pixels
  // El negro siempre es candidato: es el relleno por defecto cuando un SVG no declara fill.
  const candidates = new Set([...declared.keys(), '#000000'])
  const declaredLabs: { hex: string; lab: Lab }[] = [...candidates].map((hex) => ({ hex, lab: hexToLab(hex) }))
  const snapCache = new Map<number, string | null>()

  const pixelHexCount = new Map<string, number>()
  let opaque = 0
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 200) continue
    opaque++
    const key = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2]
    let hex = snapCache.get(key)
    if (hex === undefined) {
      const lab = rgbToLab(px[i], px[i + 1], px[i + 2])
      let bestD = SNAP_DELTA_E
      hex = null
      for (const d of declaredLabs) {
        const dist = deltaE(lab, d.lab)
        if (dist < bestD) {
          bestD = dist
          hex = d.hex
        }
      }
      snapCache.set(key, hex)
    }
    // Los píxeles de borde suavizado no se parecen a ningún fill declarado y se ignoran.
    if (hex) pixelHexCount.set(hex, (pixelHexCount.get(hex) ?? 0) + 1)
  }
  if (opaque === 0) return []

  const byName = new Map<FlagColor['name'], { total: number; hex: string; hexTotal: number }>()
  for (const [hex, count] of pixelHexCount) {
    const name = hexToName(hex)
    const entry = byName.get(name)
    if (!entry) byName.set(name, { total: count, hex, hexTotal: count })
    else {
      entry.total += count
      if (count > entry.hexTotal) {
        entry.hex = hex
        entry.hexTotal = count
      }
    }
  }

  const counted = [...byName.values()].reduce((n, e) => n + e.total, 0)
  if (counted === 0) return []
  const all = [...byName.entries()]
    .map(([name, e]) => ({ name, hex: e.hex, weight: Math.round((e.total / counted) * 1000) / 1000 }))
    .sort((a, b) => b.weight - a.weight || a.name.localeCompare(b.name, 'es'))
  const main = all.filter(
    (c) =>
      c.weight >= MIN_COLOR_SHARE ||
      (c.weight >= MIN_DETAIL_SHARE && c.name !== 'blanco' && Math.hypot(hexToLab(c.hex).a, hexToLab(c.hex).b) >= MIN_DETAIL_CHROMA),
  )
  return main.length > 0 ? main : all.slice(0, 1)
}

const DEFS_BLOCKS = /<(defs|clipPath|mask|marker|pattern|symbol)\b[\s\S]*?<\/\1>/gi
const SHAPE = /<(path|rect|circle|ellipse|polygon|polyline)\b([^>]*)>/gi

/**
 * "Simple para colorear": pocas zonas planas, sin <use>, marcadores, degradados,
 * máscaras ni líneas que hagan de relleno.
 */
export function analyzeColoring(svg: string, maxZones = 6): { simple: boolean; zones: number } {
  const hasComplex = /<(use|image|linearGradient|radialGradient|pattern|mask|marker)\b/i.test(svg)
  const visible = svg.replace(DEFS_BLOCKS, '')
  let zones = 0
  let strokeOnly = false
  for (const m of visible.matchAll(SHAPE)) {
    const attrs = m[2]
    const fill = attrs.match(/\sfill="([^"]*)"/i)?.[1]
    const stroke = attrs.match(/\sstroke="([^"]*)"/i)?.[1]
    if (fill === 'none') {
      if (stroke && stroke !== 'none') strokeOnly = true
      continue
    }
    zones++
  }
  return { simple: !hasComplex && !strokeOnly && zones >= 1 && zones <= maxZones, zones }
}

export function analyzeFlag(svg: string): FlagAnalysis {
  const declared = extractFills(svg)
  return { colors: measureColors(svg, declared), declared, coloring: analyzeColoring(svg) }
}
