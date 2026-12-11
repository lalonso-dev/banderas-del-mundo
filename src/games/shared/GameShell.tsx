import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeftIcon, StarIcon } from '../../components/Icons.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { chipClass } from '../../components/chips.ts'
import { useDocumentTitle } from '../../lib/useDocumentTitle.ts'
import { playWin } from '../../lib/sound.ts'
import { progress } from '../../state/progress.ts'
import { ContinentChips } from '../../features/explore/Filters.tsx'
import { SoundToggle } from './SoundToggle.tsx'
import { LEVEL_IDS, LEVEL_NAMES, type GameConfig, type GameOutcome, type Level } from './types.ts'

interface GameShellProps {
  /** Clave en el progreso: las estrellas se suman a este juego. */
  gameId: string
  title: string
  /** Una línea por nivel, que dice qué cambia. */
  levelHints: Record<Level, string>
  /** Título del filtro de continente. Por defecto "Banderas de". */
  continentLegend?: string
  children: (play: { config: GameConfig; finish: (outcome: GameOutcome) => void }) => ReactNode
}

type Phase =
  | { kind: 'setup' }
  | { kind: 'playing'; run: number }
  | { kind: 'done'; outcome: GameOutcome }

const levelStars: Record<Level, number> = { facil: 1, medio: 2, dificil: 3 }

function Stars({ count, total = 3, size = 'h-14 w-14' }: { count: number; total?: number; size?: string }) {
  return (
    <span className="inline-flex gap-1" role="img" aria-label={`${count} de ${total} estrellas`}>
      {Array.from({ length: total }, (_, i) => (
        <StarIcon key={i} className={`${size} ${i < count ? 'text-[#f2b705]' : 'text-ink/20'}`} />
      ))}
    </span>
  )
}

/**
 * Marco común de los juegos: elegir nivel y continente, jugar y ver las estrellas ganadas.
 * Cada juego solo pone la partida (`children`) y avisa con `finish` cuando termina.
 */
export function GameShell({ gameId, title, levelHints, continentLegend = 'Banderas de', children }: GameShellProps) {
  useDocumentTitle(title)
  const [config, setConfig] = useState<GameConfig>({ level: 'facil', continent: null })
  const [phase, setPhase] = useState<Phase>({ kind: 'setup' })
  const [runs, setRuns] = useState(0)

  const start = () => {
    setRuns(runs + 1)
    setPhase({ kind: 'playing', run: runs + 1 })
  }

  const finish = (outcome: GameOutcome) => {
    // Las estrellas se suman una sola vez por partida: fuera de "playing" no hay nada que premiar.
    if (phase.kind !== 'playing') return
    progress.addStars(gameId, outcome.stars)
    playWin()
    setPhase({ kind: 'done', outcome })
  }

  return (
    <div>
      <Link to="/juegos" className="inline-flex min-h-14 items-center gap-1 text-xl font-extrabold no-underline hover:underline">
        <ChevronLeftIcon className="h-6 w-6" />
        Todos los juegos
      </Link>
      <h1 className="mt-1 text-4xl font-black sm:text-5xl">{title}</h1>
      <div className="mt-3 flex flex-wrap gap-2">
        <SoundToggle />
        {phase.kind === 'playing' && (
          <button type="button" onClick={() => setPhase({ kind: 'setup' })} className={`${chipClass(false)} bg-white px-4!`}>
            Cambiar nivel
          </button>
        )}
      </div>

      {phase.kind === 'setup' && (
        <div className="mt-6 grid gap-7">
          <fieldset>
            <legend className="text-lg font-extrabold">Nivel</legend>
            <div className="mt-2 grid gap-4 sm:grid-cols-3">
              {LEVEL_IDS.map((level) => {
                const selected = config.level === level
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setConfig({ ...config, level })}
                    className={`flex min-h-24 flex-col items-start gap-1 rounded-3xl p-4 text-left motion-safe:transition-transform ${selected ? 'sticker -translate-x-0.5 -translate-y-0.5 bg-ink text-paper' : 'sticker-flat bg-white'}`}
                  >
                    <span className="text-2xl font-black">{LEVEL_NAMES[level]}</span>
                    <span className="flex gap-0.5">
                      {Array.from({ length: levelStars[level] }, (_, i) => (
                        <StarIcon key={i} className="h-6 w-6 text-[#f2b705]" />
                      ))}
                    </span>
                    <span className="text-lg leading-snug">{levelHints[level]}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <ContinentChips
            value={config.continent}
            onChange={(continent) => setConfig({ ...config, continent })}
            legend={continentLegend}
            allLabel="Todo el mundo"
            layout="scroll"
          />

          <div>
            <button type="button" onClick={start} className={buttonClasses('primary', 'min-h-16 px-10 text-2xl')}>
              ¡A jugar!
            </button>
          </div>
        </div>
      )}

      {phase.kind === 'playing' && (
        <div className="mt-5" key={phase.run}>
          {children({ config, finish })}
        </div>
      )}

      {phase.kind === 'done' && (
        <section aria-labelledby="fin" className="sticker mx-auto mt-8 max-w-xl rounded-3xl bg-white p-6 text-center sm:p-8">
          <h2 id="fin" className="text-4xl font-black">
            ¡Lo lograste!
          </h2>
          <div className="mt-4 flex justify-center">
            <Stars count={phase.outcome.stars} />
          </div>
          <p className="mt-4 text-2xl font-extrabold">{phase.outcome.summary}</p>
          <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
            <button type="button" onClick={start} className={buttonClasses('primary')}>
              Jugar otra vez
            </button>
            <button type="button" onClick={() => setPhase({ kind: 'setup' })} className={buttonClasses('secondary')}>
              Cambiar nivel
            </button>
            <Link to="/juegos" className={buttonClasses('secondary')}>
              Más juegos
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}
