import { describe, expect, it } from 'vitest'
import { pickSpanishVoice } from './speech.ts'

const voice = (lang: string, name = lang) => ({ lang, name }) as SpeechSynthesisVoice

describe('pickSpanishVoice', () => {
  it('prefiere es-MX', () => {
    const v = pickSpanishVoice([voice('en-US'), voice('es-ES'), voice('es-MX'), voice('es-US')])
    expect(v?.lang).toBe('es-MX')
  })
  it('acepta guion bajo en el código de idioma (Android)', () => {
    expect(pickSpanishVoice([voice('es_MX')])?.lang).toBe('es_MX')
  })
  it('cae a es-US y luego a cualquier español', () => {
    expect(pickSpanishVoice([voice('es-ES'), voice('es-US')])?.lang).toBe('es-US')
    expect(pickSpanishVoice([voice('en-GB'), voice('es-ES')])?.lang).toBe('es-ES')
  })
  it('devuelve null si no hay voz en español', () => {
    expect(pickSpanishVoice([voice('en-US'), voice('fr-FR')])).toBeNull()
    expect(pickSpanishVoice([])).toBeNull()
  })
})
