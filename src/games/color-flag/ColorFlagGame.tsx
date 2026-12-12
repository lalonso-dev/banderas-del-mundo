import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Flag } from '../../components/Flag.tsx'
import { ArrowRightIcon, CheckIcon, SpeakerIcon } from '../../components/Icons.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { coloringFlags } from '../../data/coloringFlags.ts'
import { countries } from '../../data/countries.ts'
import { CONTINENTS } from '../../lib/continents.ts'
import { isSoundEnabled, playCorrect, playPop, playTryAgain } from '../../lib/sound.ts'
import { useSpeech } from '../../lib/speech.ts'
import type { ColorName } from '../../types/country.ts'
import { starsFromRatio } from '../shared/stars.ts'
import type { GameConfig, GameOutcome } from '../shared/types.ts'
import { allPainted, buildRounds, colorReducer, createColor, currentRound, isLast, LEVELS } from './logic.ts'
import { colorLabel, PAINT, UNPAINTED } from './paint.ts'

type Note = 'idle' | 'choose-color' | 'paint-all'

interface Props {
  config: GameConfig
  finish: (outcome: GameOutcome) => void
}

export function ColorFlagGame({ config, finish }: Props) {
  const level = LEVELS[config.level]
  const built = useMemo(() => buildRounds(config, coloringFlags, countries), [config])
  const [state, dispatch] = useReducer(colorReducer, built.rounds, createColor)
  const { supported, speak } = useSpeech()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [selected, setSelected] = useState<ColorName | null>(null)
  const [peekOpen, setPeekOpen] = useState(false)
  const [note, setNote] = useState<Note>('idle')

  const round = currentRound(state)
  const { flag, country, palette } = round
  const total = state.rounds.length
  const solved = state.status === 'solved'
  const ready = allPainted(state)
  const horizontal = flag.orientation === 'horizontal'
  const modelVisible = level.showModel || peekOpen || solved
  const continentName = config.continent ? CONTINENTS[config.continent].nameEs : null

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [state.index])

  const paint = (band: number) => {
    if (solved) return
    if (selected === null) {
      setNote('choose-color')
      return
    }
    setNote('idle')
    playPop()
    dispatch({ type: 'paint', band, color: selected })
  }

  const check = () => {
    if (solved) return
    if (!ready) {
      setNote('paint-all')
      return
    }
    setNote('idle')
    const after = colorReducer(state, { type: 'check' })
    dispatch({ type: 'check' })
    if (after.status === 'solved') {
      playCorrect()
      if (isSoundEnabled()) speak(country.nameEs)
    } else {
      playTryAgain()
    }
  }

  const peek = () => {
    if (!peekOpen) dispatch({ type: 'peek' })
    setPeekOpen((open) => !open)
  }

  const next = () => {
    if (isLast(state)) {
      finish({
        stars: starsFromRatio(state.score / total),
        summary: `Coloreaste ${total} banderas${state.score === total ? ' sin equivocarte' : ''}.`,
      })
      return
    }
    setSelected(null)
    setPeekOpen(false)
    setNote('idle')
    dispatch({ type: 'next' })
  }

  let message = selected === null ? 'Elige un color y toca una franja.' : 'Toca la franja que quieres pintar.'
  if (note === 'choose-color') message = 'Primero elige un color de abajo.'
  if (note === 'paint-all') message = 'Pinta todas las franjas y luego toca Listo.'
  if (state.review.length > 0) message = '¡Casi! Revisa las franjas con línea punteada.'
  if (solved) message = `¡Muy bien! Así es la bandera de ${country.nameEs}.`

  return (
    <div>
      <p className="text-xl font-extrabold" aria-live="polite">
        Bandera {state.index + 1} de {total}
      </p>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {state.rounds.map((_, i) => (
          <span key={i} className={`sticker-flat h-3 flex-1 rounded-full ${i < state.index || (i === state.index && solved) ? 'bg-ink' : 'bg-white'}`} />
        ))}
      </div>

      {built.toppedUp && continentName && (
        <p className="mt-3 text-lg font-bold text-ink-soft">
          {continentName} tiene pocas banderas de franjas, así que agregamos otras.
        </p>
      )}

      <div className="mt-4 flex items-center gap-3">
        <h2 ref={headingRef} tabIndex={-1} className="min-w-0 flex-1 text-2xl leading-tight font-black outline-none sm:text-4xl">
          Colorea la bandera de {country.nameEs}
        </h2>
        {supported && (
          <button type="button" onClick={() => speak(country.nameEs)} aria-label={`Escuchar: ${country.nameEs}`} className={buttonClasses('secondary', 'w-14 shrink-0 px-0!')}>
            <SpeakerIcon className="h-7 w-7" />
          </button>
        )}
      </div>

      <div className="mt-3 flex min-h-16 flex-wrap items-center gap-x-5 gap-y-3">
        <p role="status" className="flex-1 basis-60 text-xl leading-tight font-extrabold sm:text-2xl">
          {message}
        </p>
        {solved && (
          <button type="button" onClick={next} className={buttonClasses('primary', 'min-h-16 px-8 text-2xl')}>
            {isLast(state) ? 'Ver mis estrellas' : 'Siguiente'}
            <ArrowRightIcon className="h-7 w-7" />
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-5 md:grid md:grid-cols-2 md:items-start">
        <div className="md:col-start-2 md:row-span-2 md:row-start-1">
          {level.showModel ? (
            <h3 className="text-xl font-extrabold">Modelo</h3>
          ) : (
            <div className="flex min-h-9 items-center gap-3">
              <h3 className="text-xl font-extrabold">Modelo</h3>
              {!solved && (
                <button type="button" onClick={peek} aria-pressed={peekOpen} className={buttonClasses('secondary', 'min-h-12 px-4 text-base')}>
                  {peekOpen ? 'Ocultar la bandera' : 'Ver la bandera'}
                </button>
              )}
            </div>
          )}
          <div className="mt-2 w-full max-w-[10rem] sm:max-w-[16rem] md:max-w-[30rem]">
            {modelVisible ? (
              <Flag key={country.iso2} country={country} alt={`Bandera de ${country.nameEs}`} eager className="sticker-flat rounded-2xl" />
            ) : (
              <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border-[3px] border-dashed border-ink/40 p-3 text-center text-lg font-bold text-ink-soft">
                Acuérdate cómo es la bandera de {country.nameEs}.
              </div>
            )}
          </div>
        </div>
        <div className="md:col-start-1 md:row-start-1">
          <h3 className="text-xl font-extrabold">Tu bandera</h3>
          <div
            role="group"
            aria-label={`Bandera de ${country.nameEs}, ${flag.bands.length} franjas`}
            className={`sticker-flat mt-2 flex aspect-[4/3] w-full max-w-[30rem] overflow-hidden rounded-2xl bg-white ${horizontal ? 'flex-col' : 'flex-row'}`}
          >
            {flag.bands.map((band, i) => {
              const color = state.painted[i]
              const inReview = state.review.includes(i)
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => paint(i)}
                  aria-label={`Franja ${i + 1} de ${flag.bands.length}: ${color ?? 'sin color'}`}
                  aria-disabled={solved}
                  className={`min-h-0 min-w-0 shadow-[inset_0_0_0_1px_rgba(23,32,61,0.3)] ${inReview ? 'outline-4 -outline-offset-8 outline-ink outline-dashed' : ''}`}
                  style={{ flex: `${band.to - band.from} 1 0%`, backgroundColor: color ? PAINT[color] : UNPAINTED }}
                />
              )
            })}
          </div>
        </div>

        <div className="md:col-start-1 md:row-start-2">
          <h3 className="text-xl font-extrabold">Colores</h3>
          <div role="group" aria-label="Colores" className="mt-2 flex flex-wrap gap-3">
            {palette.map((name) => {
              const isSelected = selected === name
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelected(name)
                    setNote('idle')
                  }}
                  className={`flex min-h-24 w-20 flex-col items-center gap-1 rounded-2xl p-2 text-base font-extrabold select-none motion-safe:transition-transform ${isSelected ? 'sticker -translate-y-1 bg-white' : 'sticker-flat bg-white'}`}
                >
                  <span className="relative block h-12 w-12 rounded-xl border-[3px] border-ink" style={{ backgroundColor: PAINT[name] }}>
                    {isSelected && (
                      <span className={`absolute inset-0 flex items-center justify-center ${name === 'blanco' || name === 'amarillo' ? 'text-ink' : 'text-white'}`}>
                        <CheckIcon className="h-7 w-7" />
                      </span>
                    )}
                  </span>
                  {colorLabel(name)}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {!solved && (
        <div className="mt-6">
          <button type="button" onClick={check} aria-disabled={!ready} className={`${buttonClasses('primary', 'min-h-16 px-10 text-2xl')} ${ready ? '' : 'opacity-60'}`}>
            Listo
          </button>
        </div>
      )}
    </div>
  )
}
