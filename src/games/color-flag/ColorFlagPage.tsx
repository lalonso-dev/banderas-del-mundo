import { GameShell } from '../shared/GameShell.tsx'
import { ColorFlagGame } from './ColorFlagGame.tsx'

export const COLOR_FLAG_ID = 'colorea-la-bandera'

export default function ColorFlagPage() {
  return (
    <GameShell
      gameId={COLOR_FLAG_ID}
      title="Colorea la bandera"
      continentLegend="Países de"
      levelHints={{
        facil: '3 banderas de 2 o 3 franjas, con modelo y pocos colores',
        medio: '3 banderas de 3 o 4 franjas, con modelo y más colores',
        dificil: '3 banderas, sin modelo: hay que acordarse',
      }}
    >
      {({ config, finish }) => <ColorFlagGame config={config} finish={finish} />}
    </GameShell>
  )
}
