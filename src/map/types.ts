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

export interface MapViewProps {
  features: MapFeature[]
  /** Países sin polígono en los datos: se dibujan como círculo. */
  circles?: MapCircle[]
  /** Encuadre. Si se omite, se ajusta a todo lo dibujado. */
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
