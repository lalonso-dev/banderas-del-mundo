import type { ColorName } from '../../types/country.ts'

/** Colores de la paleta del juego: vivos y bien distintos entre sí, para que un niño no los confunda. */
export const PAINT: Record<ColorName, string> = {
  rojo: '#e03131',
  naranja: '#f08c00',
  amarillo: '#ffd43b',
  verde: '#2f9e44',
  celeste: '#4dabf7',
  azul: '#1c4fa0',
  morado: '#7048e8',
  rosa: '#f783ac',
  café: '#8d5a3b',
  blanco: '#ffffff',
  negro: '#212529',
  gris: '#868e96',
}

export const UNPAINTED = '#f1ead7'

/** Nombre con mayúscula inicial para mostrarlo debajo de cada color. */
export const colorLabel = (name: ColorName): string => name.charAt(0).toUpperCase() + name.slice(1)
