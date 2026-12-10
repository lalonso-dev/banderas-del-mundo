import type { Geometry, Position } from 'geojson'
import type { LatLngBounds } from './types.ts'

/**
 * Los polígonos de Natural Earth se cortan en el antimeridiano (±180°): un anillo salta de 179.9 a -180
 * y un mapa plano dibujaría una raya de lado a lado. Aquí se vuelve continuo sumando 360° a los
 * puntos del otro lado (Rusia llega a ~190°, que Leaflet dibuja sin problema).
 */
function unwrapRing(ring: Position[]): Position[] {
  let offset = 0
  let prev = ring[0]?.[0] ?? 0
  return ring.map((pos) => {
    const raw = pos[0]
    if (prev - raw > 180) offset += 360
    else if (raw - prev > 180) offset -= 360
    prev = raw
    return [raw + offset, ...pos.slice(1)]
  })
}

export function unwrapAntimeridian(geometry: Geometry): Geometry {
  switch (geometry.type) {
    case 'Polygon':
      return { ...geometry, coordinates: geometry.coordinates.map(unwrapRing) }
    case 'MultiPolygon':
      return { ...geometry, coordinates: geometry.coordinates.map((poly) => poly.map(unwrapRing)) }
    default:
      return geometry
  }
}

type Polygon = Position[][]

function polygonsOf(geometry: Geometry): Polygon[] {
  if (geometry.type === 'Polygon') return [geometry.coordinates]
  if (geometry.type === 'MultiPolygon') return geometry.coordinates
  return []
}

const shiftPolygon = (poly: Polygon, delta: number): Polygon =>
  poly.map((ring) => ring.map(([lng, ...rest]) => [lng + delta, ...rest]))

function lngRange(poly: Polygon): [min: number, max: number] {
  let min = Infinity
  let max = -Infinity
  for (const [lng] of poly[0] ?? []) {
    if (lng < min) min = lng
    if (lng > max) max = lng
  }
  return [min, max]
}

/**
 * Piezas que hay que repetir al otro lado del mapa para que no falten en los bordes.
 * Un mapa plano tiene borde en ±180°, pero Chukotka (Rusia) y Fiyi lo cruzan, y Samoa, Tonga o las
 * Chatham (Nueva Zelanda) quedan del lado contrario a su vecindario. Devuelve solo las piezas
 * que cruzan (corridas -360°) o que son del Pacífico occidental y quedaron en longitudes negativas
 * (corridas +360°).
 */
export function edgeCopies(geometry: Geometry, wrapsPacific: boolean): Geometry[] {
  const west: Polygon[] = []
  const east: Polygon[] = []
  for (const poly of polygonsOf(geometry)) {
    const [min, max] = lngRange(poly)
    if (max > 180) west.push(shiftPolygon(poly, -360))
    else if (wrapsPacific && max < 0 && min > -180) east.push(shiftPolygon(poly, 360))
  }
  return [west, east].filter((p) => p.length > 0).map((coordinates) => ({ type: 'MultiPolygon', coordinates }))
}

interface Box {
  minLng: number
  maxLng: number
  minLat: number
  maxLat: number
}

/** Tramos de isla o territorio más lejanos que esto (en grados) no cuentan para el encuadre. */
const MAX_GAP_DEG = 12

function ringBox(ring: Position[]): Box {
  let minLng = Infinity
  let maxLng = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  for (const [lng, lat] of ring) {
    if (lng < minLng) minLng = lng
    if (lng > maxLng) maxLng = lng
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
  }
  return { minLng, maxLng, minLat, maxLat }
}

const area = (b: Box) => (b.maxLng - b.minLng) * (b.maxLat - b.minLat)

function gap(a: Box, b: Box): number {
  const dLng = Math.max(0, a.minLng - b.maxLng, b.minLng - a.maxLng)
  const dLat = Math.max(0, a.minLat - b.maxLat, b.minLat - a.maxLat)
  return Math.max(dLng, dLat)
}

function union(a: Box, b: Box): Box {
  return {
    minLng: Math.min(a.minLng, b.minLng),
    maxLng: Math.max(a.maxLng, b.maxLng),
    minLat: Math.min(a.minLat, b.minLat),
    maxLat: Math.max(a.maxLat, b.maxLat),
  }
}

function polygonBoxes(geometry: Geometry): Box[] {
  switch (geometry.type) {
    case 'Polygon':
      return [ringBox(geometry.coordinates[0])]
    case 'MultiPolygon':
      return geometry.coordinates.map((p) => ringBox(p[0]))
    default:
      return []
  }
}

/**
 * Encuadre para mostrar un país. Parte de su pieza más grande y le suma las piezas cercanas
 * (islas del mismo archipiélago), pero deja fuera territorios lejanos como la Guayana Francesa
 * o las Aleutianas, para que el mapa se vea centrado en el país y no en medio océano.
 */
export function countryBounds(geometry: Geometry): LatLngBounds | null {
  const boxes = polygonBoxes(geometry).sort((a, b) => area(b) - area(a))
  if (boxes.length === 0) return null
  let current = boxes[0]
  const pending = boxes.slice(1)
  let grew = true
  while (grew) {
    grew = false
    for (let i = pending.length - 1; i >= 0; i--) {
      if (gap(current, pending[i]) <= MAX_GAP_DEG) {
        current = union(current, pending[i])
        pending.splice(i, 1)
        grew = true
      }
    }
  }
  return [
    [current.minLat, current.minLng],
    [current.maxLat, current.maxLng],
  ]
}
