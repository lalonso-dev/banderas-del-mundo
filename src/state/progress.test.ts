import { describe, expect, it, vi } from 'vitest'
import { createProgressStore, type StorageLike } from './progress.ts'

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...initial }
  return {
    data,
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => {
      data[k] = v
    },
    removeItem: (k) => {
      delete data[k]
    },
  }
}

describe('progress store', () => {
  it('empieza vacío y guarda países descubiertos sin repetirlos', () => {
    const storage = memoryStorage()
    const store = createProgressStore(storage)
    store.markDiscovered('MX')
    store.markDiscovered('MX')
    store.markDiscovered('JP')
    expect(store.getState().discovered).toEqual(['MX', 'JP'])
    expect(JSON.parse(Object.values(storage.data)[0]).discovered).toEqual(['MX', 'JP'])
  })

  it('recupera lo guardado', () => {
    const storage = memoryStorage()
    createProgressStore(storage).markDiscovered('FR')
    expect(createProgressStore(storage).getState().discovered).toEqual(['FR'])
  })

  it('suma estrellas por juego e ignora cantidades no positivas', () => {
    const store = createProgressStore(memoryStorage())
    store.addStars('memorama', 2)
    store.addStars('memorama', 1)
    store.addStars('memorama', 0)
    expect(store.getState().stars).toEqual({ memorama: 3 })
  })

  it('ignora datos corruptos o de otra versión', () => {
    const key = 'banderas-del-mundo:progreso'
    expect(createProgressStore(memoryStorage({ [key]: '{no es json' })).getState().discovered).toEqual([])
    expect(createProgressStore(memoryStorage({ [key]: '{"version":99,"discovered":["MX"]}' })).getState().discovered).toEqual([])
  })

  it('sigue en memoria si el almacenamiento falla', () => {
    const broken: StorageLike = {
      getItem: () => {
        throw new Error('bloqueado')
      },
      setItem: () => {
        throw new Error('cuota')
      },
      removeItem: () => {
        throw new Error('bloqueado')
      },
    }
    const store = createProgressStore(broken)
    store.markDiscovered('MX')
    expect(store.getState().discovered).toEqual(['MX'])
    store.reset()
    expect(store.getState().discovered).toEqual([])
  })

  it('funciona sin almacenamiento y avisa a los suscriptores', () => {
    const store = createProgressStore(null)
    const listener = vi.fn()
    const off = store.subscribe(listener)
    store.markDiscovered('BR')
    expect(listener).toHaveBeenCalledTimes(1)
    off()
    store.reset()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('reset borra lo guardado', () => {
    const storage = memoryStorage()
    const store = createProgressStore(storage)
    store.markDiscovered('MX')
    store.reset()
    expect(Object.keys(storage.data)).toHaveLength(0)
    expect(store.getState().discovered).toEqual([])
  })
})
