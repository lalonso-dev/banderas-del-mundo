import type { GeometryCollection, Topology } from 'topojson-specification'

export interface TrimmedTopology {
  topology: Topology
  /** ISO2 de países del conjunto sin polígono en el TopoJSON. */
  missing: string[]
  /** Geometrías del TopoJSON sin id (Kosovo, Chipre del Norte, etc.) que se descartan. */
  anonymous: string[]
}

type Piece = GeometryCollection['geometries'][number]

function polygonArcs(g: Piece): number[][][] {
  if (g.type === 'Polygon') return [g.arcs]
  if (g.type === 'MultiPolygon') return g.arcs
  throw new Error(`Se esperaba un polígono y llegó ${g.type}`)
}

function mergePolygons(a: Piece, b: Piece, iso2: string): Piece {
  return { type: 'MultiPolygon', arcs: [...polygonArcs(a), ...polygonArcs(b)], id: iso2, properties: { iso2 } }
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
    // Natural Earth separa algunos territorios con el mismo código numérico (Australia y una isla suya):
    // se unen en un solo MultiPolygon, porque un id repetido haría que una pieza pise a la otra.
    const previous = kept.findIndex((k) => k.id === iso2)
    if (previous >= 0) {
      kept[previous] = mergePolygons(kept[previous], g, iso2)
    } else {
      kept.push({ ...g, id: iso2, properties: { iso2 } })
    }
    seen.add(iso2)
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
