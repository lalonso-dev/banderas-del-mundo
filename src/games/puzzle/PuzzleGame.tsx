import { useEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowRightIcon } from '../../components/Icons.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { countries } from '../../data/countries.ts'
import { flagUrl } from '../../lib/flagUrl.ts'
import { isSoundEnabled, playCorrect, playPop, playTryAgain } from '../../lib/sound.ts'
import { useSpeech } from '../../lib/speech.ts'
import type { Country } from '../../types/country.ts'
import { starsFromRatio } from '../shared/stars.ts'
import type { GameConfig, GameOutcome } from '../shared/types.ts'
import {
  buildPuzzles,
  createPuzzle,
  currentCountry,
  isCorrectDrop,
  isLast,
  LEVELS,
  puzzleReducer,
  totalPieces,
  trayPieces,
} from './logic.ts'
import { usePieceGroups } from './usePieceGroups.ts'

/** Movimiento mínimo, en píxeles, para que un toque cuente como arrastre y no como elegir la pieza. */
const DRAG_THRESHOLD = 8

type Note = 'idle' | 'miss'

interface Drag {
  piece: number
  pointerId: number
  startX: number
  startY: number
  moved: boolean
}

interface Props {
  config: GameConfig
  finish: (outcome: GameOutcome) => void
}

/** Un pedazo de la bandera: la imagen completa recortada con su posición de fondo. */
function pieceStyle(country: Country, piece: number, cols: number, rows: number): CSSProperties {
  const col = piece % cols
  const row = Math.floor(piece / cols)
  return {
    backgroundImage: `url(${flagUrl(country)})`,
    backgroundSize: `${cols * 100}% ${rows * 100}%`,
    backgroundPosition: `${cols > 1 ? (col / (cols - 1)) * 100 : 0}% ${rows > 1 ? (row / (rows - 1)) * 100 : 0}%`,
  }
}

export function PuzzleGame({ config, finish }: Props) {
  const level = LEVELS[config.level]
  const { cols, rows } = level
  const puzzles = useMemo(() => buildPuzzles(config, countries), [config])
  const [state, dispatch] = useReducer(puzzleReducer, undefined, () => createPuzzle(puzzles, level))
  const country = currentCountry(state)
  const groups = usePieceGroups(country, cols, rows)
  const { speak } = useSpeech()

  const boardRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const dragRef = useRef<Drag | null>(null)
  const suppressClick = useRef(false)
  const [boardWidth, setBoardWidth] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [ghost, setGhost] = useState<{ piece: number; x: number; y: number } | null>(null)
  const [note, setNote] = useState<Note>('idle')

  const solved = state.status === 'solved'
  const total = state.countries.length
  const tray = trayPieces(state)
  const pieceW = boardWidth > 0 ? boardWidth / cols : 80
  const pieceH = boardWidth > 0 ? (boardWidth * 0.75) / rows : 60
  // Fuera del tablero las piezas se achican un poco para que quepan cuatro por fila en un celular.
  const trayScale = cols >= 3 ? 0.9 : 1

  useEffect(() => {
    const el = boardRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setBoardWidth(el.clientWidth))
    observer.observe(el)
    setBoardWidth(el.clientWidth)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [state.index])

  const attempt = (piece: number, slot: number) => {
    if (solved || state.slots[slot] !== null) return
    setSelected(null)
    if (isCorrectDrop(groups, piece, slot)) {
      const action = { type: 'place', piece, slot } as const
      const after = puzzleReducer(state, action)
      dispatch(action)
      setNote('idle')
      if (after.status === 'solved') {
        playCorrect()
        if (isSoundEnabled()) speak(country.nameEs)
      } else {
        playPop()
      }
    } else {
      dispatch({ type: 'miss', piece })
      setNote('miss')
      playTryAgain()
    }
  }

  /** Casilla que está bajo el punto de la pantalla, o null si cae fuera del tablero. */
  const slotAt = (x: number, y: number): number | null => {
    const rect = boardRef.current?.getBoundingClientRect()
    if (!rect || x < rect.left || x >= rect.right || y < rect.top || y >= rect.bottom) return null
    const col = Math.floor(((x - rect.left) / rect.width) * cols)
    const row = Math.floor(((y - rect.top) / rect.height) * rows)
    return row * cols + col
  }

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>, piece: number) => {
    if (solved || (e.pointerType === 'mouse' && e.button !== 0)) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = { piece, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false }
  }

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < DRAG_THRESHOLD) return
    drag.moved = true
    setGhost({ piece: drag.piece, x: e.clientX, y: e.clientY })
  }

  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    dragRef.current = null
    if (!drag.moved) return
    // El navegador manda un clic después de soltar: no debe contar como elegir la pieza.
    // Si la pieza ya se puso, su botón desaparece y ese clic nunca llega, así que la marca caduca sola.
    suppressClick.current = true
    window.setTimeout(() => {
      suppressClick.current = false
    }, 80)
    setGhost(null)
    setSelected(null)
    const slot = slotAt(e.clientX, e.clientY)
    if (slot !== null) attempt(drag.piece, slot)
  }

  const onPointerCancel = () => {
    dragRef.current = null
    setGhost(null)
  }

  const choosePiece = (piece: number) => {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    setNote('idle')
    setSelected((current) => (current === piece ? null : piece))
  }

  const next = () => {
    if (isLast(state)) {
      finish({
        stars: starsFromRatio(state.firstTry / totalPieces(state)),
        summary: `Pusiste ${state.firstTry} de ${totalPieces(state)} piezas bien a la primera.`,
      })
      return
    }
    setSelected(null)
    setNote('idle')
    dispatch({ type: 'next' })
  }

  let message = 'Arrastra cada pieza a su lugar.'
  if (solved) message = `¡Muy bien! Es ${country.nameEs}.`
  else if (note === 'miss') message = '¡Casi! Esa pieza va en otro lugar. Inténtalo otra vez.'
  else if (selected !== null) message = 'Ahora toca la casilla donde va.'

  return (
    <div>
      <p className="text-xl font-extrabold" aria-live="polite">
        Bandera {state.index + 1} de {total}
      </p>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {state.countries.map((_, i) => (
          <span key={i} className={`sticker-flat h-3 flex-1 rounded-full ${i < state.index || (i === state.index && solved) ? 'bg-ink' : 'bg-white'}`} />
        ))}
      </div>

      <h2 ref={headingRef} tabIndex={-1} className="mt-4 text-2xl leading-tight font-black outline-none sm:text-3xl">
        Arma la bandera
      </h2>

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

      <div className="mt-3 grid items-start gap-6 md:grid-cols-2">
        <div
          ref={boardRef}
          role="group"
          aria-label={`Tablero de ${cols} por ${rows} casillas`}
          className="sticker-flat sticky top-2 z-10 aspect-[4/3] w-full max-w-[30rem] overflow-hidden rounded-2xl bg-white md:relative"
        >
          {config.level === 'facil' && !solved && (
            <img src={flagUrl(country)} alt="" width={640} height={480} className="absolute inset-0 h-full w-full object-cover opacity-25" />
          )}
          <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
            {state.slots.map((piece, slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => selected !== null && attempt(selected, slot)}
                aria-label={`Casilla fila ${Math.floor(slot / cols) + 1}, columna ${(slot % cols) + 1}${piece !== null ? ', con pieza' : ''}`}
                aria-disabled={piece !== null || solved}
                className={`min-h-0 min-w-0 ${piece === null ? 'border-2 border-dashed border-ink/40' : ''} ${piece === null && selected !== null ? 'bg-ink/10' : ''}`}
                style={piece !== null ? pieceStyle(country, piece, cols, rows) : undefined}
              />
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xl font-extrabold">{solved ? 'Bandera completa' : `Piezas (${tray.length})`}</h3>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Piezas sueltas">
            {tray.map((piece) => {
              const isSelected = selected === piece
              const isDragging = ghost?.piece === piece
              return (
                <li key={piece}>
                  <button
                    type="button"
                    aria-label={`Pieza ${piece + 1}`}
                    aria-pressed={isSelected}
                    onClick={() => choosePiece(piece)}
                    onPointerDown={(e) => onPointerDown(e, piece)}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerCancel}
                    className={`sticker-flat block touch-none rounded-lg ${isSelected ? '-translate-y-1 ring-4 ring-ink ring-offset-2' : ''} ${isDragging ? 'opacity-30' : ''}`}
                    style={{ width: pieceW * trayScale, height: pieceH * trayScale, ...pieceStyle(country, piece, cols, rows) }}
                  />
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {ghost && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 rounded-lg border-[3px] border-ink shadow-[6px_6px_0_var(--color-ink)]"
          style={{
            left: ghost.x - pieceW / 2,
            top: ghost.y - pieceH / 2,
            width: pieceW,
            height: pieceH,
            ...pieceStyle(country, ghost.piece, cols, rows),
          }}
        />
      )}
    </div>
  )
}
