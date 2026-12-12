import type { ColorName } from './country.ts'

export interface ColorBand {
  color: ColorName
  /** Inicio y fin de la franja a lo largo de su eje, de 0 a 1. */
  from: number
  to: number
}

/** Bandera de franjas completas, lista para el juego de colorear. Se genera con `npm run data:build`. */
export interface ColoringFlag {
  iso2: string
  /** horizontal: franjas apiladas de arriba abajo; vertical: de izquierda a derecha. */
  orientation: 'horizontal' | 'vertical'
  bands: ColorBand[]
}
