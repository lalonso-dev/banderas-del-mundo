import { Link } from 'react-router-dom'
import { Flag } from '../../components/Flag.tsx'
import { StarIcon } from '../../components/Icons.tsx'
import { countryByIso2 } from '../../data/countries.ts'
import { useDocumentTitle } from '../../lib/useDocumentTitle.ts'
import { useProgress } from '../../state/progress.ts'
import type { Country } from '../../types/country.ts'
import { COLOR_FLAG_ID } from '../../games/color-flag/ColorFlagPage.tsx'
import { FIND_ON_MAP_ID } from '../../games/find-on-map/FindOnMapPage.tsx'
import { MEMORY_ID } from '../../games/memory/MemoryPage.tsx'
import { PUZZLE_ID } from '../../games/puzzle/PuzzlePage.tsx'
import { WHICH_COUNTRY_ID } from '../../games/which-country/WhichCountryPage.tsx'

interface GameEntry {
  id: string
  path: string
  title: string
  description: string
  /** Banderas de adorno de la tarjeta. */
  samples: string[]
  color: string
}

/** Solo están los juegos que ya existen: cada tarjeta lleva a una pantalla que funciona. */
const GAMES: GameEntry[] = [
  {
    id: WHICH_COUNTRY_ID,
    path: '/juegos/de-que-pais-es',
    title: '¿De qué país es?',
    description: 'Mira la bandera y elige su país.',
    samples: ['JP', 'BR'],
    color: '#F2A93B',
  },
  {
    id: MEMORY_ID,
    path: '/juegos/memorama',
    title: 'Memorama',
    description: 'Voltea cartas y encuentra las parejas.',
    samples: ['MX', 'FR'],
    color: '#5BBE7A',
  },
  {
    id: FIND_ON_MAP_ID,
    path: '/juegos/encuentra-en-el-mapa',
    title: 'Encuentra en el mapa',
    description: 'Te decimos un país y tú lo buscas en el mapa.',
    samples: ['EG', 'AU'],
    color: '#6CC3E8',
  },
  {
    id: PUZZLE_ID,
    path: '/juegos/rompecabezas',
    title: 'Rompecabezas',
    description: 'Arma la bandera pieza por pieza.',
    samples: ['IT', 'CO'],
    color: '#C3A6F2',
  },
  {
    id: COLOR_FLAG_ID,
    path: '/juegos/colorea-la-bandera',
    title: 'Colorea la bandera',
    description: 'Pinta las franjas con los colores de la bandera.',
    samples: ['FR', 'NL'],
    color: '#F28B82',
  },
]

export default function GamesPage() {
  useDocumentTitle('Juegos')
  const { stars } = useProgress()

  return (
    <div>
      <h1 className="text-4xl font-black sm:text-5xl">Juegos</h1>
      <p className="mt-2 text-xl text-ink-soft">Elige un juego y gana estrellas.</p>
      <ul className="mt-6 grid gap-6 sm:grid-cols-2">
        {GAMES.map((game) => {
          const won = stars[game.id] ?? 0
          const flags = game.samples.map((iso) => countryByIso2.get(iso)).filter((c): c is Country => c !== undefined)
          return (
            <li key={game.id}>
              <Link
                to={game.path}
                className="sticker flex h-full flex-col gap-4 rounded-3xl p-5 no-underline motion-safe:transition-transform hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none"
                style={{ backgroundColor: game.color }}
              >
                <span className="flex gap-3" aria-hidden="true">
                  {flags.map((c) => (
                    <span key={c.iso2} className="w-24">
                      <Flag country={c} alt="" className="sticker-flat rounded-lg" />
                    </span>
                  ))}
                </span>
                <span className="text-3xl leading-tight font-black">{game.title}</span>
                <span className="text-xl leading-snug font-bold">{game.description}</span>
                <span className="mt-auto inline-flex items-center gap-1 text-xl font-extrabold">
                  <StarIcon className="h-7 w-7" />
                  {won === 1 ? '1 estrella' : `${won} estrellas`}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
