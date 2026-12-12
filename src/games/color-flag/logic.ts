import type { ColoringFlag } from '../../types/coloring.ts'
import { COLOR_NAMES, type ColorName, type Country } from '../../types/country.ts'
import { shuffle, type Rng } from '../shared/random.ts'
import type { GameConfig, Level } from '../shared/types.ts'

export interface ColorLevel {
  rounds: number
  /** Cantidad de franjas que puede tener la bandera (mínimo y máximo). */
  bands: [min: number, max: number]
  /** Colores que se ofrecen en total (los de la bandera y los de relleno). */
  paletteSize: number
  /** false: no se ve la bandera de modelo, hay que acordarse. */
  showModel: boolean
}

export const LEVELS: Record<Level, ColorLevel> = {
  facil: { rounds: 3, bands: [2, 3], paletteSize: 0, showModel: true },
  medio: { rounds: 3, bands: [3, 4], paletteSize: 6, showModel: true },
  dificil: { rounds: 3, bands: [2, 5], paletteSize: 8, showModel: false },
}

/** Colores distintos que usa la bandera, en el orden en que aparecen. */
export function flagColors(flag: ColoringFlag): ColorName[] {
  return [...new Set(flag.bands.map((b) => b.color))]
}

export interface Round {
  flag: ColoringFlag
  country: Country
  /** Colores que se ofrecen, ya revueltos. */
  palette: ColorName[]
}

export interface Rounds {
  rounds: Round[]
  /** true: el continente elegido no tiene suficientes banderas de franjas y se completó con otras. */
  toppedUp: boolean
}

/** Los colores de la bandera más otros al azar hasta llegar a `size` (en fácil, solo los de la bandera). */
export function buildPalette(flag: ColoringFlag, size: number, rng: Rng): ColorName[] {
  const own = flagColors(flag)
  const extra = shuffle(
    COLOR_NAMES.filter((c) => !own.includes(c)),
    rng,
  ).slice(0, Math.max(0, size - own.length))
  return shuffle([...own, ...extra], rng)
}

export function buildRounds(
  config: GameConfig,
  flags: readonly ColoringFlag[],
  countries: readonly Country[],
  rng: Rng = Math.random,
): Rounds {
  const level = LEVELS[config.level]
  const byIso = new Map(countries.map((c) => [c.iso2, c]))
  const eligible = flags.filter((f) => f.bands.length >= level.bands[0] && f.bands.length <= level.bands[1] && byIso.has(f.iso2))
  const inContinent = config.continent ? eligible.filter((f) => byIso.get(f.iso2)?.continent === config.continent) : eligible
  const picked = shuffle(inContinent, rng).slice(0, level.rounds)
  const chosen = new Set(picked.map((f) => f.iso2))
  const filler = shuffle(eligible, rng)
    .filter((f) => !chosen.has(f.iso2))
    .slice(0, level.rounds - picked.length)
  const all = [...picked, ...filler]
  return {
    toppedUp: filler.length > 0,
    rounds: all.map((flag) => ({
      flag,
      country: byIso.get(flag.iso2) as Country,
      palette: buildPalette(flag, level.paletteSize, rng),
    })),
  }
}

export interface ColorState {
  rounds: Round[]
  index: number
  /** Color puesto en cada franja, o null. */
  painted: (ColorName | null)[]
  /** Franjas que no coincidieron en la última revisión (se quitan al volver a pintarlas). */
  review: number[]
  /** Revisiones que no salieron bien en esta bandera. */
  failedChecks: number
  /** Si miró el modelo en el nivel donde no se muestra. */
  peeked: boolean
  /** Puntos ganados: 1 por bandera bien a la primera y sin ayuda, 0.5 en cualquier otro caso. */
  score: number
  status: 'painting' | 'solved'
}

export type ColorAction =
  | { type: 'paint'; band: number; color: ColorName }
  | { type: 'check' }
  | { type: 'peek' }
  | { type: 'next' }

export function createColor(rounds: Round[]): ColorState {
  return {
    rounds,
    index: 0,
    painted: rounds[0].flag.bands.map(() => null),
    review: [],
    failedChecks: 0,
    peeked: false,
    score: 0,
    status: 'painting',
  }
}

export const currentRound = (state: ColorState): Round => state.rounds[state.index]
export const isLast = (state: ColorState): boolean => state.index + 1 >= state.rounds.length
export const allPainted = (state: ColorState): boolean => state.painted.every((c) => c !== null)

/** Índices de las franjas pintadas con un color distinto al de la bandera. */
export function wrongBands(flag: ColoringFlag, painted: readonly (ColorName | null)[]): number[] {
  return flag.bands.flatMap((b, i) => (painted[i] === b.color ? [] : [i]))
}

export function colorReducer(state: ColorState, action: ColorAction): ColorState {
  switch (action.type) {
    case 'paint': {
      if (state.status !== 'painting' || action.band < 0 || action.band >= state.painted.length) return state
      if (!currentRound(state).palette.includes(action.color)) return state
      return {
        ...state,
        painted: state.painted.map((c, i) => (i === action.band ? action.color : c)),
        review: state.review.filter((i) => i !== action.band),
      }
    }
    case 'check': {
      if (state.status !== 'painting' || !allPainted(state)) return state
      const wrong = wrongBands(currentRound(state).flag, state.painted)
      if (wrong.length === 0) {
        const clean = state.failedChecks === 0 && !state.peeked
        return { ...state, review: [], status: 'solved', score: state.score + (clean ? 1 : 0.5) }
      }
      return { ...state, review: wrong, failedChecks: state.failedChecks + 1 }
    }
    case 'peek':
      return state.peeked ? state : { ...state, peeked: true }
    case 'next': {
      if (state.status !== 'solved' || isLast(state)) return state
      const index = state.index + 1
      return {
        ...state,
        index,
        painted: state.rounds[index].flag.bands.map(() => null),
        review: [],
        failedChecks: 0,
        peeked: false,
        status: 'painting',
      }
    }
  }
}
