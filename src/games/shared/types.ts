import type { ContinentId } from '../../types/country.ts'

export const LEVEL_IDS = ['facil', 'medio', 'dificil'] as const
export type Level = (typeof LEVEL_IDS)[number]

export const LEVEL_NAMES: Record<Level, string> = {
  facil: 'Fácil',
  medio: 'Medio',
  dificil: 'Difícil',
}

/** Lo que el niño elige antes de jugar. */
export interface GameConfig {
  level: Level
  /** null: banderas de todo el mundo. */
  continent: ContinentId | null
}

export type StarCount = 1 | 2 | 3

export interface GameOutcome {
  stars: StarCount
  /** Frase corta para la pantalla final, por ejemplo "Acertaste 7 de 8 a la primera". */
  summary: string
}
