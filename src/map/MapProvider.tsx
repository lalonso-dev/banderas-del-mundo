import { createContext, createElement, lazy, Suspense, useContext, type ReactNode } from 'react'
import type { MapViewComponent, MapViewProps } from './types.ts'

const LeafletMap = lazy(() => import('./leaflet/LeafletMap.tsx'))

const MapImplementationContext = createContext<MapViewComponent>(LeafletMap)

/**
 * Elige el proveedor de mapa de toda la app. Hoy es Leaflet.
 * Para Google Maps se pasaría otra implementación en `implementation` (ver VITE_GOOGLE_MAPS_KEY).
 */
export function MapProvider({ children, implementation }: { children: ReactNode; implementation?: MapViewComponent }) {
  return <MapImplementationContext value={implementation ?? LeafletMap}>{children}</MapImplementationContext>
}

export function MapView(props: MapViewProps) {
  const Implementation = useContext(MapImplementationContext)
  return (
    <Suspense
      fallback={
        <div
          role="status"
          className={`flex items-center justify-center text-lg font-bold text-ink ${props.className ?? ''}`}
          style={{ backgroundColor: props.background }}
        >
          Cargando el mapa…
        </div>
      }
    >
      {createElement(Implementation, props)}
    </Suspense>
  )
}
