import { useMemo } from 'react'
import { StateMessage } from '../../components/StateMessage.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { countries } from '../../data/countries.ts'
import { CONTINENTS, INK } from '../../lib/continents.ts'
import { countryBounds } from '../../map/geometry.ts'
import { MapView } from '../../map/MapProvider.tsx'
import type { LatLngBounds, MapCircle, MapFeature } from '../../map/types.ts'
import { useWorldGeo, type WorldGeo } from '../../map/useWorldGeo.ts'
import type { Country } from '../../types/country.ts'

const OCEAN = '#d6eef7'
const SMALL_COUNTRY_KM2 = 3000

function buildView(country: Country, geo: WorldGeo) {
  const continent = CONTINENTS[country.continent]
  const features: MapFeature[] = []
  let selected: MapFeature | null = null

  for (const c of countries) {
    const geometry = geo.get(c.iso2)
    if (!geometry) continue
    const isSelected = c.iso2 === country.iso2
    const sameContinent = c.continent === country.continent
    const feature: MapFeature = {
      id: c.iso2,
      geometry,
      label: c.nameEs,
      style: isSelected
        ? { fill: continent.color, fillOpacity: 1, stroke: INK, strokeWidth: 2.5 }
        : sameContinent
          ? { fill: continent.color, fillOpacity: 0.5, stroke: INK, strokeWidth: 0.6 }
          : { fill: '#eadfc8', fillOpacity: 1, stroke: '#cbbd9d', strokeWidth: 0.5 },
    }
    if (isSelected) selected = feature
    else features.push(feature)
  }
  if (selected) features.push(selected)

  const geometry = geo.get(country.iso2)
  const small = country.areaKm2 < SMALL_COUNTRY_KM2
  const circles: MapCircle[] =
    !geometry || small
      ? [
          {
            id: country.iso2,
            center: country.latlng,
            radiusPx: 9,
            label: country.nameEs,
            style: { fill: continent.color, fillOpacity: 1, stroke: INK, strokeWidth: 3 },
          },
        ]
      : []

  const [lat, lng] = country.latlng
  const fallback: LatLngBounds = [
    [lat - 9, lng - 9],
    [lat + 9, lng + 9],
  ]
  const fitBounds = (geometry && countryBounds(geometry)) || fallback
  return { features, circles, fitBounds, maxZoom: small || !geometry ? 6 : 5 }
}

export function MiniMap({ country }: { country: Country }) {
  const { state, retry } = useWorldGeo()
  const continent = CONTINENTS[country.continent]
  const view = useMemo(() => (state.status === 'ready' ? buildView(country, state.geo) : null), [state, country])
  const box = 'sticker-flat h-72 w-full overflow-hidden rounded-3xl sm:h-96'

  if (state.status === 'loading') {
    return (
      <div role="status" className={`${box} flex items-center justify-center text-lg font-extrabold`} style={{ backgroundColor: OCEAN }}>
        Cargando el mapa…
      </div>
    )
  }
  if (state.status === 'error' || !view) {
    return (
      <StateMessage
        role="alert"
        title="No pude cargar el mapa"
        action={
          <button type="button" onClick={retry} className={buttonClasses('primary')}>
            Intentar de nuevo
          </button>
        }
      >
        Revisa que haya internet y vuelve a intentarlo.
      </StateMessage>
    )
  }
  return (
    <MapView
      {...view}
      interactive={false}
      background={OCEAN}
      className={box}
      ariaLabel={`Mapa que muestra dónde está ${country.nameEs}, en ${continent.nameEs}. El continente aparece sombreado.`}
    />
  )
}
