import { useEffect, useMemo, useReducer, useRef } from 'react'
import { Flag } from '../../components/Flag.tsx'
import { ArrowRightIcon, CheckIcon, SpeakerIcon } from '../../components/Icons.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { countries } from '../../data/countries.ts'
import { playCorrect, playTryAgain, isSoundEnabled } from '../../lib/sound.ts'
import { useSpeech } from '../../lib/speech.ts'
import { flagColorsAlt } from '../shared/pool.ts'
import { starsFromRatio } from '../shared/stars.ts'
import type { GameConfig, GameOutcome } from '../shared/types.ts'
import { buildRounds, createGame, currentRound, gameReducer } from './logic.ts'

const QUESTION = '¿De qué país es esta bandera?'

interface Props {
  config: GameConfig
  finish: (outcome: GameOutcome) => void
}

export function WhichCountryGame({ config, finish }: Props) {
  const rounds = useMemo(() => buildRounds(config, countries), [config])
  const [state, dispatch] = useReducer(gameReducer, rounds, createGame)
  const { supported, speak } = useSpeech()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const round = currentRound(state)
  const total = state.rounds.length
  const answered = state.status === 'answered'

  // Cada pregunta nueva lleva el foco al título, para quien usa teclado o lector de pantalla.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [state.index])

  // Al acertar, el botón "Siguiente" queda a la vista aunque la bandera ocupe casi toda la pantalla.
  useEffect(() => {
    if (!answered) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    nextRef.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
  }, [answered])

  const choose = (iso2: string) => {
    if (answered || state.wrong.includes(iso2)) return
    dispatch({ type: 'choose', iso2 })
    if (iso2 === round.answer.iso2) {
      playCorrect()
      if (isSoundEnabled()) speak(round.answer.nameEs)
    } else {
      playTryAgain()
    }
  }

  const next = () => {
    if (state.index + 1 >= total) {
      finish({
        stars: starsFromRatio(state.firstTry / total),
        summary: `Acertaste ${state.firstTry} de ${total} a la primera.`,
      })
      return
    }
    dispatch({ type: 'next' })
  }

  return (
    <div>
      <p className="text-xl font-extrabold" aria-live="polite">
        Pregunta {state.index + 1} de {total}
      </p>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {state.rounds.map((_, i) => (
          <span key={i} className={`sticker-flat h-3 flex-1 rounded-full ${i < state.index || (i === state.index && answered) ? 'bg-ink' : 'bg-white'}`} />
        ))}
      </div>

      <div className="mt-5 grid items-start gap-6 md:grid-cols-2 md:gap-10">
        <div className="mx-auto w-full max-w-[17rem] sm:max-w-sm md:max-w-none">
          <Flag
            key={round.answer.iso2}
            country={round.answer}
            alt={flagColorsAlt(round.answer)}
            eager
            className="rounded-2xl border-4 border-ink shadow-[8px_8px_0_var(--color-ink)]"
          />
        </div>

        <div>
          <div className="flex items-center gap-3">
            <h2 ref={headingRef} tabIndex={-1} className="flex-1 text-3xl leading-tight font-black outline-none">
              {QUESTION}
            </h2>
            {supported && (
              <button
                type="button"
                onClick={() => speak(QUESTION)}
                aria-label="Escuchar la pregunta"
                className={buttonClasses('secondary', 'w-14 shrink-0 px-0!')}
              >
                <SpeakerIcon className="h-7 w-7" />
              </button>
            )}
          </div>

          <ul className="mt-5 grid gap-3">
            {round.options.map((option) => {
              const isAnswer = option.iso2 === round.answer.iso2
              const isWrong = state.wrong.includes(option.iso2)
              const showCorrect = answered && isAnswer
              return (
                <li key={option.iso2} className="flex gap-3">
                  {supported && (
                    <button
                      type="button"
                      onClick={() => speak(option.nameEs)}
                      aria-label={`Escuchar: ${option.nameEs}`}
                      className={buttonClasses('secondary', 'w-14 shrink-0 px-0!')}
                    >
                      <SpeakerIcon className="h-7 w-7" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => choose(option.iso2)}
                    aria-disabled={isWrong || (answered && !isAnswer)}
                    aria-pressed={showCorrect ? true : undefined}
                    className={`${buttonClasses(showCorrect ? 'primary' : 'secondary', 'flex-1 justify-start text-left text-2xl')} ${isWrong ? 'border-dashed bg-transparent text-ink-soft shadow-none!' : ''} ${answered && !isAnswer ? 'opacity-60' : ''}`}
                  >
                    {showCorrect && <CheckIcon className="h-7 w-7 shrink-0" />}
                    {option.nameEs}
                  </button>
                </li>
              )
            })}
          </ul>

          <div role="status" className="mt-5 min-h-16 text-2xl font-extrabold">
            {state.wrong.length > 0 && !answered && <p>¡Casi! Inténtalo otra vez.</p>}
            {answered && <p>¡Muy bien! Es {round.answer.nameEs}.</p>}
          </div>

          {answered && (
            <button ref={nextRef} type="button" onClick={next} className={buttonClasses('primary', 'min-h-16 px-8 text-2xl')}>
              {state.index + 1 >= total ? 'Ver mis estrellas' : 'Siguiente'}
              <ArrowRightIcon className="h-7 w-7" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
