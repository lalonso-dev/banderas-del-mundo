import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { StarIcon } from '../../components/Icons.tsx'
import { StateMessage } from '../../components/StateMessage.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { countries } from '../../data/countries.ts'
import { useDocumentTitle } from '../../lib/useDocumentTitle.ts'
import { useProgress } from '../../state/progress.ts'
import { GAMES } from '../games/catalog.ts'
import { Passport } from './Passport.tsx'
import { ResetPanel } from './ResetPanel.tsx'
import { discoveredCount, stampsByContinent, totalStars } from './logic.ts'

const plural = (n: number, one: string, many: string) => (n === 1 ? `1 ${one}` : `${n} ${many}`)

export default function ProgressPage() {
  useDocumentTitle('Mi progreso')
  const { discovered, stars } = useProgress()
  const groups = useMemo(() => stampsByContinent(countries, discovered), [discovered])
  const stamps = discoveredCount(countries, discovered)
  const starTotal = totalStars(stars)
  const isEmpty = stamps === 0 && starTotal === 0

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="text-4xl font-black sm:text-5xl">Mi progreso</h1>
        <p className="mt-2 text-xl text-ink-soft">Tus estrellas y los países que ya conoces.</p>
      </div>

      {isEmpty && (
        <StateMessage
          title="Tu pasaporte está vacío"
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/" className={buttonClasses('primary')}>
                Ver banderas
              </Link>
              <Link to="/juegos" className={buttonClasses('secondary')}>
                Jugar
              </Link>
            </div>
          }
        >
          Abre la ficha de un país para ganar su sello y juega para ganar estrellas.
        </StateMessage>
      )}

      <section aria-labelledby="estrellas">
        <h2 id="estrellas" className="sr-only">
          Estrellas
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sticker flex items-center gap-4 rounded-3xl bg-[#ffe08a] p-5">
            <StarIcon className="h-14 w-14 shrink-0" />
            <p>
              <span className="block text-5xl leading-none font-black">{starTotal}</span>
              <span className="text-xl font-extrabold">{starTotal === 1 ? 'estrella' : 'estrellas'}</span>
            </p>
          </div>
          <div className="sticker flex items-center gap-4 rounded-3xl bg-white p-5">
            <p>
              <span className="block text-5xl leading-none font-black">
                {stamps}
                <span className="text-2xl"> de {countries.length}</span>
              </span>
              <span className="text-xl font-extrabold">{stamps === 1 ? 'sello de país' : 'sellos de países'}</span>
            </p>
          </div>
        </div>

        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {GAMES.map((game) => (
            <li key={game.id} className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-white px-4 py-2 sticker-flat">
              <Link to={game.path} className="inline-flex min-h-12 items-center text-lg font-extrabold">
                {game.title}
              </Link>
              <span className="inline-flex shrink-0 items-center gap-1 text-lg font-extrabold">
                <StarIcon className="h-6 w-6" />
                {plural(stars[game.id] ?? 0, 'estrella', 'estrellas')}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="pasaporte">
        <h2 id="pasaporte" className="mb-4 text-3xl font-black">
          Mi pasaporte
        </h2>
        <Passport groups={groups} />
      </section>

      <ResetPanel />
    </div>
  )
}
