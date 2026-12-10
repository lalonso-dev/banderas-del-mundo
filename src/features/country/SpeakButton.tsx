import { SpeakerIcon } from '../../components/Icons.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { useSpeech } from '../../lib/speech.ts'

export function SpeakButton({ text }: { text: string }) {
  const { supported, speaking, noSpanishVoice, speak } = useSpeech()
  return (
    <div>
      <button type="button" onClick={() => speak(text)} disabled={!supported} className={buttonClasses('primary', 'min-h-16 text-xl')}>
        <SpeakerIcon className="h-8 w-8" />
        {speaking ? 'Escuchando…' : 'Escuchar el nombre'}
      </button>
      {!supported && <p className="mt-2 text-base text-ink-soft">Este dispositivo no puede leer en voz alta.</p>}
      {supported && noSpanishVoice && (
        <p className="mt-2 text-base text-ink-soft">Este dispositivo no tiene una voz en español, así que puede sonar raro.</p>
      )}
    </div>
  )
}
