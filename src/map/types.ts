import type { Geometry } from 'geojson'
import type { ComponentType } from 'react'

export type LatLng = [lat: number, lng: number]
export type LatLngBounds = [southWest: LatLng, northEast: LatLng]

export interface MapFeatureStyle {
  fill: string
  fillOpacity: number
  stroke: string
  strokeWidth: number
}

export interface MapFeature {
  /** ISO2 del país. */
  id: string
  geometry: Geometry
  style: MapFeatureStyle
  /** Nombre accesible del país. */
  label: string
}

export interface MapCircle {
  id: string
  center: LatLng
  /** Radio en píxeles de pantalla, para que los microestados se vean y se puedan tocar. */
  radiusPx: number
  style: MapFeatureStyle
  label: string
}

/** Bandera sobre el mapa. Aparece solo a partir de `minZoom` (o siempre si es el país elegido). */
export interface MapMarker {
  id: string
  center: LatLng
  imageUrl: string
  label: string
  minZoom: number
}

export interface MapViewProps {
  /** Varias piezas pueden compartir `id` (copias en los bordes del mapa): se eligen y se resaltan juntas. */
  features: MapFeature[]
  /** Países sin polígono en los datos: se dibujan como círculo. */
  circles?: MapCircle[]
  markers?: MapMarker[]
  /** País elegido: se dibuja con `selectedStyle` sin volver a encuadrar el mapa. */
  selectedId?: string | null
  selectedStyle?: MapFeatureStyle
  /** Límite de arrastre. */
  maxBounds?: LatLngBounds
  /** Encuadre. Cambiar el valor (aunque sea igual) vuelve a encuadrar. Si se omite, se ajusta a todo lo dibujado. */
  fitBounds?: LatLngBounds
  /** Zoom máximo al encuadrar, para que un país diminuto no llene la pantalla. */
  maxZoom?: number
  /** false: el mapa es una imagen fija (no se arrastra ni se hace zoom). */
  interactive?: boolean
  onFeatureClick?: (id: string) => void
  /** Descripción para lectores de pantalla. */
  ariaLabel: string
  /** Color del océano. */
  background: string
  className?: string
}

/**
 * Contrato de un proveedor de mapa. Hoy solo existe LeafletMap.
 * Para Google Maps bastaría con otra implementación de este componente.
 */
export type MapViewComponent = ComponentType<MapViewProps>
