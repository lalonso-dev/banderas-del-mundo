import type { Feature, FeatureCollection, Geometry } from 'geojson'
import { useCallback, useEffect, useState } from 'react'
import { feature } from 'topojson-client'
import type { Topology } from 'topojson-specification'
import { unwrapAntimeridian } from './geometry.ts'

export type WorldGeo = ReadonlyMap<string, Geometry>

let cache: Promise<WorldGeo> | null = null

async function loadWorldGeo(): Promise<WorldGeo> {
  const response = await fetch(`${import.meta.env.BASE_URL}geo/world.topo.json`)
  if (!response.ok) throw new Error(`No se pudo cargar el mapa (${response.status})`)
  const topology = (await response.json()) as Topology
  const collection = feature(topology, topology.objects.countries) as unknown as FeatureCollection
  const map = new Map<string, Geometry>()
  for (const f of collection.features as Feature[]) {
    if (typeof f.id === 'string') map.set(f.id, unwrapAntimeridian(f.geometry))
  }
  return map
}

export type WorldGeoState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; geo: WorldGeo }

/** Geometrías de los países por ISO2. Se descarga una sola vez y se comparte entre pantallas. */
export function useWorldGeo(): { state: WorldGeoState; retry: () => void } {
  const [state, setState] = useState<WorldGeoState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    cache ??= loadWorldGeo().catch((error: unknown) => {
      cache = null
      throw error
    })
    cache.then(
      (geo) => !cancelled && setState({ status: 'ready', geo }),
      () => !cancelled && setState({ status: 'error' }),
    )
    return () => {
      cancelled = true
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  return { state, retry }
}
