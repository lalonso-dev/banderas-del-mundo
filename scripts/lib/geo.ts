import type { GeometryCollection, Topology } from 'topojson-specification'

export interface TrimmedTopology {
  topology: Topology
  /** ISO2 de países del conjunto sin polígono en el TopoJSON. */
  missing: string[]
  /** Geometrías del TopoJSON sin id (Kosovo, Chipre del Norte, etc.) que se descartan. */
  anonymous: string[]
}

/**
 * Recorta world-atlas a los países pedidos. Las geometrías conservan solo
 * properties.iso2; los arcos sin uso se dejan (el tamaño sigue siendo razonable).
 */
export function trimTopology(source: Topology, ccn3ToIso2: Map<string, string>): TrimmedTopology {
  const countries = source.objects.countries as GeometryCollection
  const kept: GeometryCollection['geometries'] = []
  const anonymous: string[] = []
  const seen = new Set<string>()

  for (const g of countries.geometries) {
    const id = g.id == null ? '' : String(g.id).padStart(3, '0')
    if (!id) {
      anonymous.push(String((g.properties as { name?: string } | undefined)?.name ?? 'sin nombre'))
      continue
    }
    const iso2 = ccn3ToIso2.get(id)
    if (!iso2) continue
    seen.add(iso2)
    kept.push({ ...g, id: iso2, properties: { iso2 } })
  }

  const missing = [...ccn3ToIso2.values()].filter((iso2) => !seen.has(iso2)).sort()
  const topology: Topology = {
    type: 'Topology',
    arcs: source.arcs,
    transform: source.transform,
    objects: { countries: { type: 'GeometryCollection', geometries: kept } },
  }
  return { topology, missing, anonymous }
}
