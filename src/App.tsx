import { RouterProvider } from 'react-router-dom'
import { MapProvider } from './map/MapProvider.tsx'
import { router } from './routes.tsx'

export default function App() {
  return (
    <MapProvider>
      <RouterProvider router={router} />
    </MapProvider>
  )
}
