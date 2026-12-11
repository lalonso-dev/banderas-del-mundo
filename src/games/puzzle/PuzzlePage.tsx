import { GameShell } from '../shared/GameShell.tsx'
import { PuzzleGame } from './PuzzleGame.tsx'

export const PUZZLE_ID = 'rompecabezas'

export default function PuzzlePage() {
  return (
    <GameShell
      gameId={PUZZLE_ID}
      title="Rompecabezas"
      levelHints={{
        facil: '3 banderas de 4 piezas, con una guía',
        medio: '2 banderas de 9 piezas',
        dificil: '2 banderas de 16 piezas',
      }}
    >
      {({ config, finish }) => <PuzzleGame config={config} finish={finish} />}
    </GameShell>
  )
}
