import type { ColorName, ContinentId } from '../types/country.ts'
import { CONTINENT_IDS } from '../types/country.ts'

export interface ContinentInfo {
  id: ContinentId
  nameEs: string
  /** Color del continente en chips, mapa y fichas. El texto sobre él es siempre `ink`. */
  color: string
}

/** Un solo color por continente, usado igual en chips, mapa y fichas. */
export const CONTINENTS: Record<ContinentId, ContinentInfo> = {
  africa: { id: 'africa', nameEs: 'África', color: '#F2A93B' },
  norteamerica: { id: 'norteamerica', nameEs: 'América del Norte', color: '#5BBE7A' },
  sudamerica: { id: 'sudamerica', nameEs: 'América del Sur', color: '#EE7C9B' },
  asia: { id: 'asia', nameEs: 'Asia', color: '#E5604D' },
  europa: { id: 'europa', nameEs: 'Europa', color: '#5B8DEF' },
  oceania: { id: 'oceania', nameEs: 'Oceanía', color: '#3FC1C9' },
}

export const CONTINENT_LIST: ContinentInfo[] = CONTINENT_IDS.map((id) => CONTINENTS[id])

export function isContinentId(value: string | null | undefined): value is ContinentId {
  return !!value && value in CONTINENTS
}

export const INK = '#17203D'

/** Color de muestra para mostrar cada nombre de color en filtros y paleta. */
export const COLOR_SWATCH: Record<ColorName, string> = {
  rojo: '#CE1126',
  naranja: '#FF8200',
  amarillo: '#FFCE00',
  verde: '#009739',
  celeste: '#75AADB',
  azul: '#00205B',
  morado: '#6A1B9A',
  rosa: '#F48FB1',
  café: '#7B4A2A',
  blanco: '#FFFFFF',
  negro: '#111111',
  gris: '#808080',
}
