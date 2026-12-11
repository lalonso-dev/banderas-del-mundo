import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'banderas-del-mundo:sonido'

function read(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

let enabled = typeof window === 'undefined' ? true : read()
const listeners = new Set<() => void>()

export function isSoundEnabled(): boolean {
  return enabled
}

export function setSoundEnabled(value: boolean): void {
  enabled = value
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? 'on' : 'off')
  } catch {
    // Sin almacenamiento: el ajuste dura solo mientras la página está abierta.
  }
  listeners.forEach((l) => l())
}

export function useSoundEnabled(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => enabled,
  )
}

let context: AudioContext | null = null

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !enabled) return null
  try {
    context ??= new window.AudioContext()
    if (context.state === 'suspended') void context.resume()
    return context
  } catch {
    return null
  }
}

function note(ctx: AudioContext, frequency: number, start: number, duration: number, volume = 0.16, type: OscillatorType = 'sine') {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = frequency
  const t0 = ctx.currentTime + start
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.05)
}

/** Acierto: tres notas que suben. Todos los sonidos se sintetizan, no hay archivos de audio. */
export function playCorrect(): void {
  const ctx = audio()
  if (!ctx) return
  note(ctx, 523.25, 0, 0.18)
  note(ctx, 659.25, 0.1, 0.18)
  note(ctx, 783.99, 0.2, 0.3)
}

/** "Casi": dos notas suaves y cálidas, sin tono de error. */
export function playTryAgain(): void {
  const ctx = audio()
  if (!ctx) return
  note(ctx, 392, 0, 0.22, 0.12, 'triangle')
  note(ctx, 349.23, 0.16, 0.3, 0.12, 'triangle')
}

/** Pareja o logro pequeño. */
export function playPop(): void {
  const ctx = audio()
  if (!ctx) return
  note(ctx, 660, 0, 0.12, 0.14)
  note(ctx, 880, 0.08, 0.2, 0.14)
}

/** Fin del juego: un arpegio corto y alegre. */
export function playWin(): void {
  const ctx = audio()
  if (!ctx) return
  ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(ctx, f, i * 0.12, 0.3))
}
