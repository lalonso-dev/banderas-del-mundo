import { flagUrl } from '../lib/flagUrl.ts'
import { CONTINENTS, INK } from '../lib/continents.ts'
import type { ContinentId, Country } from '../types/country.ts'
import { countryBounds, edgeCopies } from './geometry.ts'
import type { LatLng, LatLngBounds, MapCircle, MapFeature, MapFeatureStyle, MapMarker } from './types.ts'
import type { Geometry } from 'geojson'
import type { WorldGeo } from './useWorldGeo.ts'

export const OCEAN = '#d6eef7'

/** Encuadre inicial: todos los países, sin la Antártida ni el hielo polar vacío. */
export const WORLD_VIEW: LatLngBounds = [
  [-56, -170],
  [80, 190],
]

/** Límite de arrastre: un poco más allá de las copias de los bordes (Chukotka, Pacífico). */
export const WORLD_MAX_BOUNDS: LatLngBounds = [
  [-80, -200],
  [85, 215],
]

/** Encuadre de cada continente. Cifras fijas porque Rusia y el Pacífico cruzan el antimeridiano. */
export const CONTINENT_VIEWS: Record<ContinentId, LatLngBounds> = {
  africa: [
    [-36, -27],
    [38, 60],
  ],
  norteamerica: [
    [5, -170],
    [72, -52],
  ],
  sudamerica: [
    [-57, -83],
    [13, -33],
  ],
  asia: [
    [-11, 26],
    [56, 146],
  ],
  europa: [
    [34, -25],
    [71, 45],
  ],
  oceania: [
    [-48, 110],
    [14, 206],
  ],
}

/** Debajo de esta área el país se dibuja también como círculo, para poder tocarlo en el mapa mundial. */
export const SMALL_COUNTRY_KM2 = 12_000
const CIRCLE_RADIUS_PX = 6

const BASE_STYLE = (continent: ContinentId): MapFeatureStyle => ({
  fill: CONTINENTS[continent].color,
  fillOpacity: 1,
  stroke: INK,
  strokeWidth: 0.7,
})

export const SELECTED_STYLE: MapFeatureStyle = { fill: '#ffffff', fillOpacity: 1, stroke: INK, strokeWidth: 3.5 }

/**
 * Zoom mínimo al que cabe la bandera de un país sobre su territorio sin tapar a los vecinos.
 * Con Mercator en el ecuador un píxel mide 156.5 km / 2^zoom; queremos unos 28 px de ancho.
 * Redondeado hacia arriba a medios niveles y acotado para que hasta el Vaticano aparezca al acercarse.
 */
export function flagMinZoom(areaKm2: number): number {
  const sideKm = Math.sqrt(Math.max(areaKm2, 1))
  const zoom = Math.log2(4382 / sideKm)
  return Math.min(7, Math.max(1, Math.ceil(zoom * 2) / 2))
}

export interface WorldLayers {
  features: MapFeature[]
  circles: MapCircle[]
  markers: MapMarker[]
}

const wrapsPacific = (c: Country) => c.continent === 'oceania'

/** Países que tienen su copia del otro lado del mapa: sus círculos y banderas también. */
const copyLng = (c: Country): number | null => (wrapsPacific(c) && c.latlng[1] < 0 ? c.latlng[1] + 360 : null)

/** Estilo de cada país en el mapa mundial: el color de su continente, salvo que un juego pida otro. */
export type StyleFor = (country: Country) => MapFeatureStyle

export function buildWorldLayers(geo: WorldGeo, list: readonly Country[], styleFor: StyleFor = (c) => BASE_STYLE(c.continent)): WorldLayers {
  const features: MapFeature[] = []
  const circles: MapCircle[] = []
  const markers: MapMarker[] = []

  for (const c of list) {
    const style = styleFor(c)
    const geometry = geo.get(c.iso2)
    if (geometry) {
      features.push({ id: c.iso2, label: c.nameEs, geometry, style })
      for (const copy of edgeCopies(geometry, wrapsPacific(c))) {
        features.push({ id: c.iso2, label: c.nameEs, geometry: copy, style })
      }
    }

    const centers: LatLng[] = [c.latlng]
    const shifted = copyLng(c)
    if (shifted !== null) centers.push([c.latlng[0], shifted])

    if (!geometry || c.areaKm2 < SMALL_COUNTRY_KM2) {
      for (const center of centers) {
        circles.push({ id: c.iso2, label: c.nameEs, center, radiusPx: CIRCLE_RADIUS_PX, style: { ...style, strokeWidth: 1.5 } })
      }
    }
    for (const center of centers) {
      markers.push({ id: c.iso2, label: c.nameEs, center, imageUrl: flagUrl(c), minZoom: flagMinZoom(c.areaKm2) })
    }
  }
  return { features, circles, markers }
}

export interface MapView {
  bounds: LatLngBounds
  maxZoom: number
}

export const WORLD_MAP_VIEW: MapView = { bounds: WORLD_VIEW, maxZoom: 8 }

/** Encuadre para mostrar un país: su territorio principal, o un cuadro alrededor de su centro si no hay polígono. */
export function countryView(country: Country, geometry: Geometry | undefined): MapView {
  const [lat, lng] = country.latlng
  const fallback: LatLngBounds = [
    [lat - 8, lng - 8],
    [lat + 8, lng + 8],
  ]
  const small = !geometry || country.areaKm2 < SMALL_COUNTRY_KM2
  return { bounds: (geometry && countryBounds(geometry)) || fallback, maxZoom: small ? 6 : 5 }
}
