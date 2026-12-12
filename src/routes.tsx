import { createBrowserRouter } from 'react-router-dom'
import { Layout } from './components/Layout.tsx'
import CountryPage from './features/country/CountryPage.tsx'
import GamesPage from './features/games/GamesPage.tsx'
import ExplorePage from './features/explore/ExplorePage.tsx'
import NotFoundPage from './features/notfound/NotFoundPage.tsx'
import ColorFlagPage from './games/color-flag/ColorFlagPage.tsx'
import FindOnMapPage from './games/find-on-map/FindOnMapPage.tsx'
import MemoryPage from './games/memory/MemoryPage.tsx'
import ProgressPage from './features/progress/ProgressPage.tsx'
import PuzzlePage from './games/puzzle/PuzzlePage.tsx'
import WhichCountryPage from './games/which-country/WhichCountryPage.tsx'
import WorldMapPage from './features/worldmap/WorldMapPage.tsx'

export const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { index: true, element: <ExplorePage /> },
        { path: 'pais/:iso2', element: <CountryPage /> },
        { path: 'mapa', element: <WorldMapPage /> },
        { path: 'juegos', element: <GamesPage /> },
        { path: 'progreso', element: <ProgressPage /> },
        { path: 'juegos/de-que-pais-es', element: <WhichCountryPage /> },
        { path: 'juegos/memorama', element: <MemoryPage /> },
        { path: 'juegos/encuentra-en-el-mapa', element: <FindOnMapPage /> },
        { path: 'juegos/rompecabezas', element: <PuzzlePage /> },
        { path: 'juegos/colorea-la-bandera', element: <ColorFlagPage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
)
