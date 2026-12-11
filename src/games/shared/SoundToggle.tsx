import { SpeakerIcon, SpeakerOffIcon } from '../../components/Icons.tsx'
import { setSoundEnabled, useSoundEnabled } from '../../lib/sound.ts'

/** Apaga o prende los efectos y la voz automática del juego. Los botones de escuchar siempre funcionan. */
export function SoundToggle() {
  const on = useSoundEnabled()
  return (
    <button
      type="button"
      onClick={() => setSoundEnabled(!on)}
      className="sticker-flat inline-flex min-h-14 items-center gap-2 rounded-full bg-white px-4 text-lg font-extrabold select-none"
    >
      {on ? <SpeakerIcon className="h-6 w-6" /> : <SpeakerOffIcon className="h-6 w-6" />}
      {on ? 'Sonido' : 'Sin sonido'}
    </button>
  )
}
