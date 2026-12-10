import { useCallback, useEffect, useRef, useState } from 'react'

const PREFERRED_LANGS = ['es-MX', 'es-US', 'es-419']

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

/** Elige la mejor voz en español disponible: es-MX, luego es-US/es-419, luego cualquier es-*. */
export function pickSpanishVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const norm = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-')
  for (const lang of PREFERRED_LANGS) {
    const exact = voices.find((v) => norm(v).toLowerCase() === lang.toLowerCase())
    if (exact) return exact
  }
  return voices.find((v) => norm(v).toLowerCase().startsWith('es')) ?? null
}

export interface Speech {
  supported: boolean
  speaking: boolean
  /** True si el dispositivo tiene voces pero ninguna en español. */
  noSpanishVoice: boolean
  speak: (text: string) => void
  cancel: () => void
}

export function useSpeech(): Speech {
  const supported = isSpeechSupported()
  const [speaking, setSpeaking] = useState(false)
  const [noSpanishVoice, setNoSpanishVoice] = useState(false)
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null)

  useEffect(() => {
    if (!supported) return
    const synth = window.speechSynthesis
    const load = () => {
      const voices = synth.getVoices()
      voiceRef.current = pickSpanishVoice(voices)
      setNoSpanishVoice(voices.length > 0 && voiceRef.current === null)
    }
    load()
    synth.addEventListener('voiceschanged', load)
    return () => {
      synth.removeEventListener('voiceschanged', load)
      synth.cancel()
    }
  }, [supported])

  const speak = useCallback(
    (text: string) => {
      if (!supported) return
      const synth = window.speechSynthesis
      synth.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = voiceRef.current?.lang ?? 'es-MX'
      if (voiceRef.current) utterance.voice = voiceRef.current
      utterance.rate = 0.85
      utterance.onstart = () => setSpeaking(true)
      utterance.onend = () => setSpeaking(false)
      utterance.onerror = () => setSpeaking(false)
      synth.speak(utterance)
    },
    [supported],
  )

  const cancel = useCallback(() => {
    if (supported) window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [supported])

  return { supported, speaking, noSpanishVoice, speak, cancel }
}
