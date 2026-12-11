import { GameShell } from '../shared/GameShell.tsx'
import { WhichCountryGame } from './WhichCountryGame.tsx'

export const WHICH_COUNTRY_ID = 'de-que-pais-es'

export default function WhichCountryPage() {
  return (
    <GameShell
      gameId={WHICH_COUNTRY_ID}
      title="¿De qué país es?"
      levelHints={{
        facil: '3 opciones, de lugares muy distintos',
        medio: '4 opciones',
        dificil: '4 opciones con banderas parecidas',
      }}
    >
      {({ config, finish }) => <WhichCountryGame config={config} finish={finish} />}
    </GameShell>
  )
}
