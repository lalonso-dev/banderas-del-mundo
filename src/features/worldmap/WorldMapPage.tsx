import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckIcon, FlagIcon } from '../../components/Icons.tsx'
import { StateMessage } from '../../components/StateMessage.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { chipClass } from '../../components/chips.ts'
import { countries, countryByIso2 } from '../../data/countries.ts'
import { useDocumentTitle } from '../../lib/useDocumentTitle.ts'
import { MapView } from '../../map/MapProvider.tsx'
import { useWorldGeo } from '../../map/useWorldGeo.ts'
import {
  buildWorldLayers,
  CONTINENT_VIEWS,
  countryView,
  OCEAN,
  SELECTED_STYLE,
  WORLD_MAP_VIEW,
  WORLD_MAX_BOUNDS,
  WORLD_VIEW,
  type MapView as View,
} from '../../map/world.ts'
import type { ContinentId } from '../../types/country.ts'
import { ContinentChips } from '../explore/Filters.tsx'
import { CountryCard } from './CountryCard.tsx'
import { CountryPicker } from './CountryPicker.tsx'

const mapBox = 'sticker-flat h-[62vw] max-h-[72dvh] min-h-[24rem] w-full overflow-hidden rounded-3xl'

const MAP_LABEL =
  'Mapa del mundo con los países de cada continente en su propio color. Se puede mover con las flechas y acercar con más y menos. ' +
  'Debajo del mapa hay una lista para elegir un país sin usar el mapa.'

export default function WorldMapPage() {
  useDocumentTitle('Mapa del mundo')
  const { state, retry } = useWorldGeo()
  const [params, setParams] = useSearchParams()
  const [flagsOn, setFlagsOn] = useState(false)
  // null: todo el mundo está marcado; undefined: el mapa ya se movió a un país y ninguna marca aplica.
  const [continent, setContinent] = useState<ContinentId | null | undefined>(() => (params.get('pais') ? undefined : null))
  // Cuando el niño toca el mapa o la lista, el encuadre lo decide él; antes, lo que diga la URL.
  const [chosenView, setChosenView] = useState<View | null>(null)
  const mapWrapRef = useRef<HTMLDivElement>(null)

  // El país elegido vive en la URL (?pais=JP): al volver desde su ficha la tarjeta sigue ahí.
  const fromUrl = (params.get('pais') ?? '').toUpperCase()
  const selectedId = countryByIso2.has(fromUrl) ? fromUrl : null
  const [initialId] = useState(selectedId)
  const select = (id: string | null) => setParams(id ? { pais: id } : {}, { replace: true })

  const layers = useMemo(() => (state.status === 'ready' ? buildWorldLayers(state.geo, countries) : null), [state])
  const initialView = useMemo<View>(() => {
    const country = initialId ? countryByIso2.get(initialId) : undefined
    return country && state.status === 'ready' ? countryView(country, state.geo.get(country.iso2)) : WORLD_MAP_VIEW
  }, [initialId, state])
  const view = chosenView ?? initialView
  const selected = selectedId ? countryByIso2.get(selectedId) : undefined

  const chooseContinent = (id: ContinentId | null) => {
    setContinent(id)
    // Un arreglo nuevo en cada toque: vuelve a encuadrar aunque el niño haya movido el mapa.
    const bounds = id ? CONTINENT_VIEWS[id] : WORLD_VIEW
    setChosenView({ bounds: [bounds[0], bounds[1]], maxZoom: 8 })
  }

  /** Elegir desde la lista: encuadra el país y sube al mapa para que se vea el resultado. */
  const chooseFromList = (iso2: string) => {
    const country = countryByIso2.get(iso2)
    if (!country) return
    select(iso2)
    setContinent(undefined)
    if (state.status === 'ready') setChosenView(countryView(country, state.geo.get(iso2)))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    mapWrapRef.current?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && selectedId) select(null)
  }

  return (
    <div onKeyDown={onKeyDown}>
      <h1 className="text-4xl font-black sm:text-5xl">Mapa del mundo</h1>
      <p className="mt-2 text-xl text-ink-soft">Toca un país para ver su bandera.</p>

      <div className="mt-5 grid gap-5">
        <ContinentChips value={continent} onChange={chooseContinent} legend="Ir a" allLabel="Todo el mundo" layout="scroll" />
        <div>
          <button type="button" aria-pressed={flagsOn} onClick={() => setFlagsOn((on) => !on)} className={`${chipClass(flagsOn)} bg-white`}>
            {flagsOn ? <CheckIcon className="h-5 w-5" /> : <FlagIcon className="h-5 w-5" />}
            Banderas en el mapa
          </button>
        </div>
      </div>

      <div ref={mapWrapRef} className="mt-5">
        {state.status === 'loading' && (
          <div role="status" className={`${mapBox} flex items-center justify-center text-xl font-extrabold`} style={{ backgroundColor: OCEAN }}>
            Cargando el mapa…
          </div>
        )}
        {state.status === 'error' && (
          <StateMessage
            role="alert"
            title="No pude cargar el mapa"
            action={
              <button type="button" onClick={retry} className={buttonClasses('primary')}>
                Intentar de nuevo
              </button>
            }
          >
            Revisa que haya internet y vuelve a intentarlo. Mientras tanto puedes elegir un país de la lista.
          </StateMessage>
        )}
        {layers && (
          <MapView
            features={layers.features}
            circles={layers.circles}
            markers={flagsOn ? layers.markers : undefined}
            selectedId={selectedId}
            selectedStyle={SELECTED_STYLE}
            maxBounds={WORLD_MAX_BOUNDS}
            fitBounds={view.bounds}
            maxZoom={view.maxZoom}
            onFeatureClick={select}
            ariaLabel={MAP_LABEL}
            background={OCEAN}
            className={mapBox}
          />
        )}
      </div>

      <div className="mt-4 sm:max-w-xl">
        {selected ? (
          <CountryCard key={selected.iso2} country={selected} onClose={() => select(null)} />
        ) : (
          <p className="flex min-h-[10.5rem] items-center justify-center rounded-3xl border-[3px] border-dashed border-ink/40 p-4 text-center text-xl font-bold text-ink-soft">
            Toca un país en el mapa y aquí aparece su bandera.
          </p>
        )}
      </div>

      <div aria-live="polite" className="visually-hidden">
        {selected ? `${selected.nameEs}. Capital: ${selected.capitalEs}.` : ''}
      </div>

      <CountryPicker selectedId={selectedId} onSelect={chooseFromList} />
    </div>
  )
}
