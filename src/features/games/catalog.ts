import { COLOR_FLAG_ID } from '../../games/color-flag/ColorFlagPage.tsx'
import { FIND_ON_MAP_ID } from '../../games/find-on-map/FindOnMapPage.tsx'
import { MEMORY_ID } from '../../games/memory/MemoryPage.tsx'
import { PUZZLE_ID } from '../../games/puzzle/PuzzlePage.tsx'
import { WHICH_COUNTRY_ID } from '../../games/which-country/WhichCountryPage.tsx'

export interface GameEntry {
  id: string
  path: string
  title: string
  description: string
  /** Banderas de adorno de la tarjeta. */
  samples: string[]
  color: string
}

/** Catálogo de juegos. Solo están los que ya existen: cada entrada lleva a una pantalla que funciona. */
export const GAMES: GameEntry[] = [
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

