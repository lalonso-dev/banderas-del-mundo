import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { iconSvg } from '../scripts/build-icons.ts'

/** Lee ancho y alto del encabezado IHDR de un PNG. */
function pngSize(path: string): [number, number] {
  const buf = readFileSync(path)
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)]
}

describe('ícono provisional', () => {
  it('el SVG no lleva texto y usa los seis colores de continente', () => {
    const svg = iconSvg(true)
    expect(svg).not.toMatch(/<text/)
    for (const color of ['#F2A93B', '#5BBE7A', '#EE7C9B', '#E5604D', '#5B8DEF', '#3FC1C9']) {
      expect(svg).toContain(color)
    }
  })

  it('la versión a sangre no redondea esquinas y la redondeada sí', () => {
    expect(iconSvg(true)).toContain('rx="104"')
    expect(iconSvg(false)).not.toContain('rx="104"')
  })

  it('los PNG generados tienen el tamaño que declara el manifest', () => {
    expect(pngSize('public/icons/icon-192.png')).toEqual([192, 192])
    expect(pngSize('public/icons/icon-512.png')).toEqual([512, 512])
    expect(pngSize('public/icons/icon-maskable-512.png')).toEqual([512, 512])
    expect(pngSize('public/icons/apple-touch-icon.png')).toEqual([180, 180])
  })
})
