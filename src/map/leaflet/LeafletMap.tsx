import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import type { MapFeatureStyle, MapViewProps } from '../types.ts'

const toPathOptions = (s: MapFeatureStyle): L.PathOptions => ({
  fillColor: s.fill,
  fillOpacity: s.fillOpacity,
  color: s.stroke,
  weight: s.strokeWidth,
  opacity: 1,
})

/** Implementación de MapView con Leaflet, sin tiles: países sobre un color de océano. */
export default function LeafletMap(props: MapViewProps) {
  const { features, circles, fitBounds, maxZoom, interactive = true, onFeatureClick, ariaLabel, background, className } = props
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.FeatureGroup | null>(null)
  const clickRef = useRef(onFeatureClick)

  useEffect(() => {
    clickRef.current = onFeatureClick
  }, [onFeatureClick])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const map = L.map(el, {
      zoomControl: interactive,
      attributionControl: false,
      dragging: interactive,
      touchZoom: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      zoomSnap: 0.25,
      minZoom: 1,
      zoomAnimation: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    })
    if (!interactive) el.removeAttribute('tabindex')
    mapRef.current = map
    layerRef.current = L.featureGroup().addTo(map)
    map.setView([20, 0], 2)

    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(el)
    return () => {
      observer.disconnect()
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
  }, [interactive])

  useEffect(() => {
    const map = mapRef.current
    const group = layerRef.current
    if (!map || !group) return
    group.clearLayers()

    for (const f of features) {
      const layer = L.geoJSON(
        { type: 'Feature', properties: { id: f.id }, geometry: f.geometry } as GeoJSON.Feature,
        { style: () => toPathOptions(f.style), interactive: !!clickRef.current },
      )
      layer.on('click', () => clickRef.current?.(f.id))
      group.addLayer(layer)
    }
    for (const c of circles ?? []) {
      const marker = L.circleMarker(c.center, { radius: c.radiusPx, ...toPathOptions(c.style), interactive: !!clickRef.current })
      marker.on('click', () => clickRef.current?.(c.id))
      group.addLayer(marker)
    }

    const bounds = fitBounds ? L.latLngBounds(fitBounds) : group.getBounds()
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [24, 24], maxZoom: maxZoom ?? 8, animate: false })
  }, [features, circles, fitBounds, maxZoom])

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      className={className}
      style={{ backgroundColor: background }}
    />
  )
}
