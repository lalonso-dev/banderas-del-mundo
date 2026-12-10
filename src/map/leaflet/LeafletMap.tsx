import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './leaflet-map.css'
import { useCallback, useEffect, useRef } from 'react'
import type { MapFeatureStyle, MapMarker, MapViewProps } from '../types.ts'

const toPathOptions = (s: MapFeatureStyle): L.PathOptions => ({
  fillColor: s.fill,
  fillOpacity: s.fillOpacity,
  color: s.stroke,
  weight: s.strokeWidth,
  opacity: 1,
})

const FALLBACK_SELECTED: MapFeatureStyle = { fill: '#ffffff', fillOpacity: 1, stroke: '#17203d', strokeWidth: 3.5 }

/** Lo que hace falta de una capa de Leaflet para resaltarla: sirve para polígonos y círculos. */
interface StyledLayer {
  setStyle(options: L.PathOptions): unknown
  bringToFront(): unknown
}
interface FeatureEntry {
  layer: StyledLayer
  base: MapFeatureStyle
}
interface MarkerEntry {
  marker: L.Marker
  minZoom: number
}

function flagIcon(m: MapMarker): L.DivIcon {
  const img = document.createElement('img')
  img.src = m.imageUrl
  img.alt = ''
  img.width = 40
  img.height = 30
  img.draggable = false
  return L.divIcon({ className: 'flag-marker', html: img, iconSize: [44, 34], iconAnchor: [22, 17] })
}

/** Implementación de MapView con Leaflet, sin tiles: países sobre un color de océano. */
export default function LeafletMap(props: MapViewProps) {
  const {
    features,
    circles,
    markers,
    selectedId = null,
    selectedStyle = FALLBACK_SELECTED,
    maxBounds,
    fitBounds,
    maxZoom,
    interactive = true,
    onFeatureClick,
    ariaLabel,
    background,
    className,
  } = props
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.FeatureGroup | null>(null)
  const markerLayerRef = useRef<L.LayerGroup | null>(null)
  const entriesRef = useRef(new Map<string, FeatureEntry[]>())
  const markerEntriesRef = useRef(new Map<string, MarkerEntry[]>())
  const selectedRef = useRef<string | null>(null)
  const clickRef = useRef(onFeatureClick)

  useEffect(() => {
    clickRef.current = onFeatureClick
  }, [onFeatureClick])

  /** Muestra cada bandera a partir de su zoom mínimo; la del país elegido se ve siempre y más grande. */
  const syncMarkers = useCallback(() => {
    const map = mapRef.current
    const group = markerLayerRef.current
    if (!map || !group) return
    const zoom = map.getZoom()
    for (const [id, list] of markerEntriesRef.current) {
      const selected = id === selectedRef.current
      for (const { marker, minZoom } of list) {
        const show = selected || zoom >= minZoom
        const shown = group.hasLayer(marker)
        if (show && !shown) group.addLayer(marker)
        else if (!show && shown) group.removeLayer(marker)
        marker.getElement()?.classList.toggle('is-selected', selected)
        marker.setZIndexOffset(selected ? 1000 : 0)
      }
    }
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const map = L.map(el, {
      zoomControl: false,
      attributionControl: false,
      dragging: interactive,
      touchZoom: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      zoomSnap: 0.25,
      minZoom: interactive ? 0 : 1,
      maxZoom: 9,
      maxBoundsViscosity: 0.9,
      zoomAnimation: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    })
    if (interactive) L.control.zoom({ position: 'topleft', zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(map)
    else el.removeAttribute('tabindex')
    mapRef.current = map
    layerRef.current = L.featureGroup().addTo(map)
    markerLayerRef.current = L.layerGroup().addTo(map)
    map.setView([20, 0], 2)
    map.on('zoomend', syncMarkers)

    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(el)
    const entries = entriesRef.current
    const markerEntries = markerEntriesRef.current
    return () => {
      observer.disconnect()
      map.off('zoomend', syncMarkers)
      map.remove()
      mapRef.current = null
      layerRef.current = null
      markerLayerRef.current = null
      entries.clear()
      markerEntries.clear()
    }
  }, [interactive, syncMarkers])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    map.setMaxBounds(maxBounds ? L.latLngBounds(maxBounds) : (undefined as unknown as L.LatLngBounds))
  }, [maxBounds])

  // Polígonos y círculos.
  useEffect(() => {
    const group = layerRef.current
    if (!group) return
    group.clearLayers()
    const entries = entriesRef.current
    entries.clear()
    const remember = (id: string, layer: StyledLayer, base: MapFeatureStyle) => {
      const list = entries.get(id) ?? []
      list.push({ layer, base })
      entries.set(id, list)
    }

    for (const f of features) {
      const layer = L.geoJSON(
        { type: 'Feature', properties: { id: f.id }, geometry: f.geometry } as GeoJSON.Feature,
        { style: () => toPathOptions(f.style), interactive: !!clickRef.current },
      )
      layer.on('click', () => clickRef.current?.(f.id))
      group.addLayer(layer)
      remember(f.id, layer, f.style)
    }
    for (const c of circles ?? []) {
      const marker = L.circleMarker(c.center, { radius: c.radiusPx, ...toPathOptions(c.style), interactive: !!clickRef.current })
      marker.on('click', () => clickRef.current?.(c.id))
      group.addLayer(marker)
      remember(c.id, marker, c.style)
    }
  }, [features, circles])

  // Banderas.
  useEffect(() => {
    const group = markerLayerRef.current
    if (!group) return
    group.clearLayers()
    const entries = markerEntriesRef.current
    entries.clear()
    for (const m of markers ?? []) {
      const marker = L.marker(m.center, { icon: flagIcon(m), keyboard: false, interactive: !!clickRef.current })
      marker.on('click', () => clickRef.current?.(m.id))
      const list = entries.get(m.id) ?? []
      list.push({ marker, minZoom: m.minZoom })
      entries.set(m.id, list)
    }
    syncMarkers()
  }, [markers, syncMarkers])

  // País elegido: resalta sin tocar el encuadre.
  useEffect(() => {
    selectedRef.current = selectedId
    for (const [id, list] of entriesRef.current) {
      const selected = id === selectedId
      for (const { layer, base } of list) layer.setStyle(toPathOptions(selected ? selectedStyle : base))
    }
    for (const entry of entriesRef.current.get(selectedId ?? '') ?? []) entry.layer.bringToFront()
    syncMarkers()
  }, [selectedId, selectedStyle, features, circles, markers, syncMarkers])

  // Encuadre.
  useEffect(() => {
    const map = mapRef.current
    const group = layerRef.current
    if (!map || !group) return
    const bounds = fitBounds ? L.latLngBounds(fitBounds) : group.getBounds()
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [24, 24], maxZoom: maxZoom ?? 8, animate: false })
  }, [features, circles, fitBounds, maxZoom])

  return (
    <div
      ref={containerRef}
      role={interactive ? 'group' : 'img'}
      aria-label={ariaLabel}
      className={className}
      style={{ backgroundColor: background }}
    />
  )
}
