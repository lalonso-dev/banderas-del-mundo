import { useEffect, useState } from 'react'
import { flagUrl } from '../../lib/flagUrl.ts'
import type { Country } from '../../types/country.ts'
import { groupIdenticalPieces } from './logic.ts'

// Medidas divisibles entre 2, 3 y 4 para que cada pieza caiga en píxeles enteros.
const WIDTH = 240
const HEIGHT = 180

/**
 * Qué piezas de la bandera se ven idénticas (Alemania tiene tres iguales por franja).
 * Dibuja la bandera en un canvas y compara cada pieza. Mientras carga, o si falla, cada pieza es única.
 */
export function usePieceGroups(country: Country, cols: number, rows: number): number[] {
  const identity = Array.from({ length: cols * rows }, (_, i) => i)
  const [found, setFound] = useState<{ key: string; groups: number[] } | null>(null)
  const key = `${country.iso2}:${cols}x${rows}`

  useEffect(() => {
    let cancelled = false
    const image = new Image()
    image.onload = () => {
      if (cancelled) return
      try {
        const canvas = document.createElement('canvas')
        canvas.width = WIDTH
        canvas.height = HEIGHT
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) return
        ctx.drawImage(image, 0, 0, WIDTH, HEIGHT)
        const pw = WIDTH / cols
        const ph = HEIGHT / rows
        const pieces: Uint8ClampedArray[] = []
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) pieces.push(ctx.getImageData(c * pw, r * ph, pw, ph).data)
        }
        setFound({ key, groups: groupIdenticalPieces(pieces) })
      } catch {
        // Sin canvas legible, cada pieza se trata como única y el juego sigue.
      }
    }
    image.src = flagUrl(country)
    return () => {
      cancelled = true
    }
  }, [country, cols, rows, key])

  return found?.key === key ? found.groups : identity
}
