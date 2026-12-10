import { createBrowserRouter } from 'react-router-dom'
import { Layout } from './components/Layout.tsx'
import CountryPage from './features/country/CountryPage.tsx'
import ExplorePage from './features/explore/ExplorePage.tsx'
import NotFoundPage from './features/notfound/NotFoundPage.tsx'
import WorldMapPage from './features/worldmap/WorldMapPage.tsx'

export const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { index: true, element: <ExplorePage /> },
        { path: 'pais/:iso2', element: <CountryPage /> },
        { path: 'mapa', element: <WorldMapPage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
)
