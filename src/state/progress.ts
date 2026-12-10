import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'banderas-del-mundo:progreso'
const VERSION = 1

export interface ProgressData {
  version: typeof VERSION
  /** ISO2 de países cuya ficha ya se visitó. */
  discovered: string[]
  /** Estrellas ganadas por juego. */
  stars: Record<string, number>
}

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

const empty = (): ProgressData => ({ version: VERSION, discovered: [], stars: {} })

function parse(raw: string | null): ProgressData {
  if (!raw) return empty()
  try {
    const data = JSON.parse(raw) as Partial<ProgressData>
    if (data.version !== VERSION || !Array.isArray(data.discovered)) return empty()
    const stars: Record<string, number> = {}
    for (const [k, v] of Object.entries(data.stars ?? {})) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) stars[k] = Math.floor(v)
    }
    return { version: VERSION, discovered: data.discovered.filter((x) => typeof x === 'string'), stars }
  } catch {
    return empty()
  }
}

/** Progreso del niño. Si localStorage falla, sigue funcionando en memoria. */
export function createProgressStore(storage: StorageLike | null) {
  let state: ProgressData
  try {
    state = parse(storage?.getItem(STORAGE_KEY) ?? null)
  } catch {
    state = empty()
  }
  const listeners = new Set<() => void>()

  function commit(next: ProgressData) {
    state = next
    try {
      storage?.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Cuota llena o almacenamiento bloqueado: el progreso queda solo en memoria.
    }
    listeners.forEach((l) => l())
  }

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    markDiscovered(iso2: string) {
      if (state.discovered.includes(iso2)) return
      commit({ ...state, discovered: [...state.discovered, iso2] })
    },
    addStars(gameId: string, amount: number) {
      if (amount <= 0) return
      commit({ ...state, stars: { ...state.stars, [gameId]: (state.stars[gameId] ?? 0) + Math.floor(amount) } })
    },
    reset() {
      try {
        storage?.removeItem(STORAGE_KEY)
      } catch {
        // Sin acceso al almacenamiento: solo se limpia la memoria.
      }
      state = empty()
      listeners.forEach((l) => l())
    },
  }
}

export type ProgressStore = ReturnType<typeof createProgressStore>

function browserStorage(): StorageLike | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export const progress: ProgressStore = createProgressStore(browserStorage())

export function useProgress(): ProgressData {
  return useSyncExternalStore(progress.subscribe, progress.getState)
}
