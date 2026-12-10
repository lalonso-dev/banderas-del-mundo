export const CONTINENT_IDS = [
  'africa',
  'norteamerica',
  'sudamerica',
  'asia',
  'europa',
  'oceania',
] as const

export type ContinentId = (typeof CONTINENT_IDS)[number]

export const COLOR_NAMES = [
  'rojo',
  'naranja',
  'amarillo',
  'verde',
  'celeste',
  'azul',
  'morado',
  'rosa',
  'café',
  'blanco',
  'negro',
  'gris',
] as const

export type ColorName = (typeof COLOR_NAMES)[number]

export interface FlagColor {
  name: ColorName
  /** Hex exacto tomado del SVG, en minúsculas (#rrggbb). */
  hex: string
  /** Fracción del área de la bandera (0 a 1). */
  weight: number
}

export interface Country {
  iso2: string
  iso3: string
  ccn3: string
  nameEs: string
  nameOfficialEs: string
  capitalEs: string
  continent: ContinentId
  region: string
  subregion: string
  latlng: [number, number]
  areaKm2: number
  /** ISO2 de países vecinos por tierra. */
  borders: string[]
  languagesEs: string[]
  currencyEs: { code: string; name: string }[]
  flag: {
    /** Ruta pública del SVG 4x3. */
    svg: string
    colors: FlagColor[]
    hasStars: boolean
    coloring: { simple: boolean; zones: number }
  }
  geo: {
    /** false: el país no tiene polígono en el TopoJSON y se dibuja como círculo. */
    hasPolygon: boolean
  }
}
