/**
 * Genera el ícono provisional de la app: una bandera ondeando con los seis colores de continente.
 * Sin texto. Se reemplaza cuando exista un logo definitivo (basta cambiar `iconSvg`).
 *
 * Salidas: public/icon.svg y public/icons/*.png (192, 512, maskable y apple-touch).
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'

const PAPER = '#fff8ec'
const INK = '#17203d'
// Mismos colores que `src/lib/continents.ts`, en el orden en que se ven en la bandera.
const BANDS = ['#F2A93B', '#5BBE7A', '#EE7C9B', '#E5604D', '#5B8DEF', '#3FC1C9']

const POLE_X = 150
const FLAG_LEFT = 158
const FLAG_RIGHT = 392
const BAND_WIDTH = (FLAG_RIGHT - FLAG_LEFT) / BANDS.length

/** Contorno de la bandera ondeando: dos crestas arriba y abajo, desfasadas. */
const FLAG_PATH =
  `M${FLAG_LEFT} 150 C 205 118, 245 182, 300 150 S 368 126, ${FLAG_RIGHT} 150 ` +
  `L${FLAG_RIGHT} 306 C 368 282, 340 336, 300 306 S 205 272, ${FLAG_LEFT} 306 Z`

/**
 * @param rounded esquinas redondeadas (ícono "any"); en falso va a sangre, que es lo que piden
 * los íconos maskable y el de iOS, porque el sistema les pone su propia máscara.
 */
export function iconSvg(rounded: boolean): string {
  const bands = BANDS.map(
    (color, i) => `<rect x="${FLAG_LEFT + i * BAND_WIDTH}" y="100" width="${BAND_WIDTH + 0.5}" height="260" fill="${color}"/>`,
  ).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" ${rounded ? 'rx="104" ' : ''}fill="${PAPER}"/>
  <defs><clipPath id="flag"><path d="${FLAG_PATH}"/></clipPath></defs>
  <path d="${FLAG_PATH}" transform="translate(11 11)" fill="${INK}"/>
  <g clip-path="url(#flag)">${bands}</g>
  <path d="${FLAG_PATH}" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>
  <rect x="${POLE_X - 9}" y="118" width="18" height="312" rx="9" fill="${INK}"/>
  <circle cx="${POLE_X}" cy="116" r="17" fill="${INK}"/>
</svg>
`
}

function png(svg: string, size: number): Buffer {
  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: size }, font: { loadSystemFonts: false } })
  return resvg.render().asPng()
}

function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..')
  const out = join(root, 'public')
  mkdirSync(join(out, 'icons'), { recursive: true })
  const rounded = iconSvg(true)
  const bleed = iconSvg(false)
  writeFileSync(join(out, 'icon.svg'), rounded)
  writeFileSync(join(out, 'icons/icon-192.png'), png(rounded, 192))
  writeFileSync(join(out, 'icons/icon-512.png'), png(rounded, 512))
  writeFileSync(join(out, 'icons/icon-maskable-512.png'), png(bleed, 512))
  writeFileSync(join(out, 'icons/apple-touch-icon.png'), png(bleed, 180))
  console.log('Íconos generados en public/icon.svg y public/icons/')
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
