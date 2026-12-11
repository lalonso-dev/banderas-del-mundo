import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Flag } from '../../components/Flag.tsx'
import { ArrowRightIcon, SpeakerIcon } from '../../components/Icons.tsx'
import { StateMessage } from '../../components/StateMessage.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { countries, countryByIso2 } from '../../data/countries.ts'
import { CONTINENTS, INK } from '../../lib/continents.ts'
import { isSoundEnabled, playCorrect, playTryAgain } from '../../lib/sound.ts'
import { useSpeech } from '../../lib/speech.ts'
import { MapView } from '../../map/MapProvider.tsx'
import type { LatLngBounds, MapFeatureStyle } from '../../map/types.ts'
import { useWorldGeo, type WorldGeo } from '../../map/useWorldGeo.ts'
import { buildWorldLayers, CONTINENT_VIEWS, OCEAN, WORLD_MAX_BOUNDS, WORLD_VIEW } from '../../map/world.ts'
import { starsFromRatio } from '../shared/stars.ts'
import type { GameConfig, GameOutcome } from '../shared/types.ts'
import { buildTargets, createFind, currentTarget, findReducer } from './logic.ts'

const mapBox = 'sticker-flat h-[78vw] max-h-[60dvh] min-h-[20rem] w-full overflow-hidden rounded-3xl'

const MAP_LABEL =
  'Mapa del mundo sin nombres. Hay que tocar o hacer clic en el país que se pide. ' +
  'El teclado solo mueve y acerca el mapa: este juego se juega tocando.'

/** Sin pista de color: todos los países del mismo tono, para que cuente dónde está cada uno. */
const NEUTRAL: MapFeatureStyle = { fill: '#eadfc8', fillOpacity: 1, stroke: INK, strokeWidth: 0.7 }
const FOUND_STYLE: MapFeatureStyle = { fill: '#c8f2d4', fillOpacity: 1, stroke: INK, strokeWidth: 3.5 }
const MISS_STYLE: MapFeatureStyle = { fill: '#ffe3a3', fillOpacity: 1, stroke: INK, strokeWidth: 3.5 }

const copyBounds = (b: LatLngBounds): LatLngBounds => [b[0], b[1]]

interface Props {
  config: GameConfig
  finish: (outcome: GameOutcome) => void
}

export function FindOnMapGame({ config, finish }: Props) {
  const { state: geoState, retry } = useWorldGeo()
  if (geoState.status === 'loading') {
    return (
      <div role="status" className={`${mapBox} flex items-center justify-center text-xl font-extrabold`} style={{ backgroundColor: OCEAN }}>
        Cargando el mapa…
      </div>
    )
  }
  if (geoState.status === 'error') {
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
  return <Round config={config} finish={finish} geo={geoState.geo} />
}

function Round({ config, finish, geo }: Props & { geo: WorldGeo }) {
  const targets = useMemo(() => buildTargets(config, countries), [config])
  const [state, dispatch] = useReducer(findReducer, targets, createFind)
  const { supported, speak } = useSpeech()
  const headingRef = useRef<HTMLHeadingElement>(null)

  const baseBounds = config.continent ? CONTINENT_VIEWS[config.continent] : WORLD_VIEW
  const [bounds, setBounds] = useState<LatLngBounds>(() => copyBounds(baseBounds))

  const colored = config.level === 'facil'
  const layers = useMemo(
    () => buildWorldLayers(geo, countries, (c) => (colored ? { ...NEUTRAL, fill: CONTINENTS[c.continent].color } : NEUTRAL)),
    [geo, colored],
  )

  const target = currentTarget(state)
  const total = state.targets.length
  const resolved = state.status === 'found' || state.status === 'revealed'
  const showFlag = config.level !== 'dificil'
  const question = `Encuentra: ${target.nameEs}`

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [state.index])

  const tap = (iso2: string) => {
    const action = { type: 'tap', iso2 } as const
    const after = findReducer(state, action)
    if (after === state) return
    dispatch(action)
    if (after.status === 'found') {
      playCorrect()
      if (isSoundEnabled()) speak(target.nameEs)
    } else {
      playTryAgain()
      if (after.status === 'revealed' && isSoundEnabled()) speak(target.nameEs)
    }
  }

  const next = () => {
    if (state.index + 1 >= total) {
      finish({
        stars: starsFromRatio(state.firstTry / total),
        summary: `Encontraste ${state.firstTry} de ${total} a la primera.`,
      })
      return
    }
    dispatch({ type: 'next' })
  }

  const tapped = state.lastTap ? countryByIso2.get(state.lastTap.iso2) : undefined
  const selectedStyle = state.lastTap?.correct ? FOUND_STYLE : MISS_STYLE

  return (
    <div>
      <p className="text-xl font-extrabold" aria-live="polite">
        Pregunta {state.index + 1} de {total}
      </p>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {state.targets.map((_, i) => (
          <span key={i} className={`sticker-flat h-3 flex-1 rounded-full ${i < state.index || (i === state.index && resolved) ? 'bg-ink' : 'bg-white'}`} />
        ))}
      </div>

      <div className="sticker-flat mt-4 flex items-center gap-3 rounded-3xl bg-white p-3 sm:gap-4 sm:p-4">
        {showFlag && (
          <div className="w-20 shrink-0 sm:w-32">
            <Flag key={target.iso2} country={target} alt={`Bandera de ${target.nameEs}`} eager className="rounded-lg border-[3px] border-ink" />
          </div>
        )}
        <h2 ref={headingRef} tabIndex={-1} className="min-w-0 flex-1 text-xl leading-tight font-black outline-none sm:text-4xl">
          {question}
        </h2>
        {supported && (
          <button type="button" onClick={() => speak(target.nameEs)} aria-label={`Escuchar: ${target.nameEs}`} className={buttonClasses('secondary', 'w-14 shrink-0 px-0!')}>
            <SpeakerIcon className="h-7 w-7" />
          </button>
        )}
      </div>

      <div className="mt-4 flex min-h-16 flex-wrap items-center gap-x-5 gap-y-3">
        <div role="status" className="flex-1 basis-60 text-2xl leading-tight font-extrabold">
          {state.status === 'asking' && !state.lastTap && <p>Toca el país en el mapa.</p>}
          {state.status === 'asking' && state.lastTap && tapped && <p>¡Casi! Ese es {tapped.nameEs}. Inténtalo otra vez.</p>}
          {state.status === 'found' && <p>¡Muy bien! Es {target.nameEs}.</p>}
          {state.status === 'revealed' && <p>Mira, ¡está aquí! Es {target.nameEs}.</p>}
        </div>
        {resolved && (
          <button type="button" onClick={next} className={buttonClasses('primary', 'min-h-16 px-8 text-2xl')}>
            {state.index + 1 >= total ? 'Ver mis estrellas' : 'Siguiente'}
            <ArrowRightIcon className="h-7 w-7" />
          </button>
        )}
      </div>

      <div className="mt-4">
        <MapView
          features={layers.features}
          circles={layers.circles}
          selectedId={state.lastTap?.iso2 ?? null}
          selectedStyle={selectedStyle}
          maxBounds={WORLD_MAX_BOUNDS}
          fitBounds={bounds}
          maxZoom={9}
          onFeatureClick={tap}
          ariaLabel={MAP_LABEL}
          background={OCEAN}
          className={mapBox}
        />
      </div>

      <div className="mt-3">
        <button type="button" onClick={() => setBounds(copyBounds(baseBounds))} className={buttonClasses('secondary')}>
          {config.continent ? 'Centrar el mapa' : 'Ver todo el mapa'}
        </button>
      </div>
    </div>
  )
}
