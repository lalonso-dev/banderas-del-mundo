import { GameShell } from '../shared/GameShell.tsx'
import { FindOnMapGame } from './FindOnMapGame.tsx'

export const FIND_ON_MAP_ID = 'encuentra-en-el-mapa'

export default function FindOnMapPage() {
  return (
    <GameShell
      gameId={FIND_ON_MAP_ID}
      title="Encuentra en el mapa"
      continentLegend="Países de"
      levelHints={{
        facil: 'Países grandes, con colores por continente',
        medio: 'Países medianos y grandes, sin colores',
        dificil: 'Todos, también los pequeños, sin bandera de pista',
      }}
    >
      {({ config, finish }) => <FindOnMapGame config={config} finish={finish} />}
    </GameShell>
  )
}
