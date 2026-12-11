import type { StarCount } from './types.ts'

/**
 * Estrellas según qué tan bien salió (0 a 1). Terminar siempre da al menos una:
 * el juego premia, nunca castiga.
 */
export function starsFromRatio(ratio: number): StarCount {
  if (ratio >= 0.85) return 3
  if (ratio >= 0.6) return 2
  return 1
}
