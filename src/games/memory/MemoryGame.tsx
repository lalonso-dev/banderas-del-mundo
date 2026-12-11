import { useEffect, useMemo, useRef, useState } from 'react'
import { Flag } from '../../components/Flag.tsx'
import { CheckIcon } from '../../components/Icons.tsx'
import { countries, countryByIso2 } from '../../data/countries.ts'
import { CONTINENTS } from '../../lib/continents.ts'
import { isSoundEnabled, playPop, playTryAgain } from '../../lib/sound.ts'
import { useSpeech } from '../../lib/speech.ts'
import { starsFromRatio } from '../shared/stars.ts'
import type { GameConfig, GameOutcome } from '../shared/types.ts'
import { buildDeck, createMemory, flip, isComplete, isFaceUp, isMatch, resolve, starsRatio, type Card, type MemoryState } from './logic.ts'

/** Pausa para ver la pareja antes de seguir: más larga si falló, para dar tiempo de recordar dónde estaba cada carta. */
const MATCH_MS = 800
const MISS_MS = 1500

type Feedback = { kind: 'idle' } | { kind: 'match'; name: string } | { kind: 'miss' }

function gridClass(cards: number): string {
  if (cards <= 12) return 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6'
  if (cards <= 16) return 'grid-cols-4 lg:grid-cols-8'
  return 'grid-cols-4 lg:grid-cols-6'
}

const nameSize = (name: string) => (name.length <= 6 ? 'text-lg' : name.length <= 11 ? 'text-base' : name.length <= 18 ? 'text-sm' : 'text-[0.8rem]')

interface CardButtonProps {
  card: Card
  position: number
  state: MemoryState
  onFlip: (id: number) => void
}

function CardButton({ card, position, state, onFlip }: CardButtonProps) {
  const country = countryByIso2.get(card.pair)
  const up = isFaceUp(state, card)
  const matched = state.matched.includes(card.pair)
  if (!country) return null

  const label = !up
    ? `Carta ${position}, boca abajo`
    : card.kind === 'flag'
      ? `Bandera de ${country.nameEs}${matched ? ', pareja encontrada' : ''}`
      : `Nombre: ${country.nameEs}${matched ? ', pareja encontrada' : ''}`

  return (
    <button
      type="button"
      onClick={() => onFlip(card.id)}
      aria-disabled={up}
      aria-label={label}
      className={`relative flex min-h-[4.75rem] w-full items-center justify-center rounded-2xl p-1 select-none motion-safe:transition-transform ${
        !up
          ? 'sticker bg-ink active:translate-x-1 active:translate-y-1 active:shadow-none'
          : matched
            ? 'sticker-flat'
            : 'sticker-flat bg-white'
      }`}
      style={matched ? { backgroundColor: CONTINENTS[country.continent].color } : undefined}
    >
      {!up && (
        <span aria-hidden="true" className="text-4xl font-black text-paper">
          ?
        </span>
      )}
      {up && card.kind === 'flag' && <Flag country={country} alt="" className="sticker-flat rounded-md" />}
      {up && card.kind === 'name' && (
        <span className={`text-center leading-tight font-black break-words hyphens-auto ${nameSize(country.nameEs)}`}>{country.nameEs}</span>
      )}
      {matched && <CheckIcon className="absolute top-1 right-1 h-5 w-5 rounded-full bg-white p-0.5" />}
    </button>
  )
}

interface Props {
  config: GameConfig
  finish: (outcome: GameOutcome) => void
}

export function MemoryGame({ config, finish }: Props) {
  const cards = useMemo(() => buildDeck(config, countries), [config])
  const [state, setState] = useState(() => createMemory(cards))
  const [feedback, setFeedback] = useState<Feedback>({ kind: 'idle' })
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { speak } = useSpeech()
  const pairs = cards.length / 2

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  const onFlip = (id: number) => {
    const next = flip(state, id)
    if (next === state) return
    setState(next)
    const card = state.cards.find((c) => c.id === id)
    const country = card ? countryByIso2.get(card.pair) : undefined
    if (country && isSoundEnabled()) speak(country.nameEs)
    if (next.flipped.length < 2) {
      setFeedback({ kind: 'idle' })
      return
    }

    const match = isMatch(next)
    if (match) {
      playPop()
      setFeedback({ kind: 'match', name: country?.nameEs ?? '' })
    } else {
      playTryAgain()
      setFeedback({ kind: 'miss' })
    }
    timer.current = setTimeout(
      () => {
        const resolved = resolve(next)
        setState(resolved)
        // El mensaje de la jugada solo dura mientras las dos cartas están a la vista.
        setFeedback({ kind: 'idle' })
        if (isComplete(resolved)) {
          finish({
            stars: starsFromRatio(starsRatio(pairs, resolved.moves)),
            summary: `Encontraste las ${pairs} parejas en ${resolved.moves} intentos.`,
          })
        }
      },
      match ? MATCH_MS : MISS_MS,
    )
  }

  const found = state.matched.length
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 text-xl font-extrabold">
        <p>
          Parejas: {found} de {pairs}
        </p>
        <p>Intentos: {state.moves}</p>
      </div>
      <p className="mt-1 text-lg text-ink-soft">
        {config.level === 'facil' ? 'Busca las dos banderas iguales.' : 'Busca cada bandera con el nombre de su país.'}
      </p>

      <div role="status" className="mt-3 min-h-10 text-2xl font-extrabold">
        {feedback.kind === 'miss' && <p>¡Casi! Inténtalo otra vez.</p>}
        {feedback.kind === 'match' && <p>¡Pareja! Es {feedback.name}.</p>}
      </div>

      <ul className={`mt-3 grid gap-3 ${gridClass(cards.length)}`}>
        {state.cards.map((card, i) => (
          <li key={card.id} className="flex">
            <CardButton card={card} position={i + 1} state={state} onFlip={onFlip} />
          </li>
        ))}
      </ul>
    </div>
  )
}
