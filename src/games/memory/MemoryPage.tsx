import { GameShell } from '../shared/GameShell.tsx'
import { MemoryGame } from './MemoryGame.tsx'

export const MEMORY_ID = 'memorama'

export default function MemoryPage() {
  return (
    <GameShell
      gameId={MEMORY_ID}
      title="Memorama"
      levelHints={{
        facil: '6 parejas: bandera con bandera',
        medio: '8 parejas: bandera con nombre',
        dificil: '12 parejas: bandera con nombre',
      }}
    >
      {({ config, finish }) => <MemoryGame config={config} finish={finish} />}
    </GameShell>
  )
}
