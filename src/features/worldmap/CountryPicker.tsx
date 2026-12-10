import { useMemo, useState } from 'react'
import { Flag } from '../../components/Flag.tsx'
import { ListIcon } from '../../components/Icons.tsx'
import { countries } from '../../data/countries.ts'
import { CONTINENTS } from '../../lib/continents.ts'
import { normalizeText } from '../../lib/text.ts'
import { SearchField } from '../explore/Filters.tsx'

interface CountryPickerProps {
  selectedId: string | null
  onSelect: (iso2: string) => void
}

/**
 * Otra forma de elegir un país: una lista con buscador. Los polígonos del mapa no se pueden
 * recorrer con el teclado ni con lector de pantalla, y así también sirve para quien no atina a tocar un país chico.
 */
export function CountryPicker({ selectedId, onSelect }: CountryPickerProps) {
  const [query, setQuery] = useState('')
  const results = useMemo(() => {
    const q = normalizeText(query)
    return q ? countries.filter((c) => normalizeText(c.nameEs).includes(q)) : countries
  }, [query])

  return (
    <details className="mt-8">
      <summary className="sticker-flat inline-flex min-h-14 list-none items-center gap-3 rounded-2xl bg-white px-6 text-lg font-extrabold select-none [&::-webkit-details-marker]:hidden">
        <ListIcon className="h-6 w-6" />
        Elegir de la lista
      </summary>
      <div className="mt-5">
        <SearchField value={query} onChange={setQuery} />
        <p role="status" className="mt-3 text-lg text-ink-soft">
          {results.length === 1 ? '1 país' : `${results.length} países`}
        </p>
        {results.length === 0 ? (
          <p className="mt-3 text-xl font-bold">No hay países con ese nombre. Prueba con otras letras.</p>
        ) : (
          <ul className="mt-3 grid max-h-96 grid-cols-1 gap-3 overflow-y-auto p-1 pr-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((c) => {
              const selected = c.iso2 === selectedId
              return (
                <li key={c.iso2}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelect(c.iso2)}
                    className={`flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-lg font-extrabold ${selected ? 'sticker' : 'sticker-flat'}`}
                    style={{ backgroundColor: CONTINENTS[c.continent].color }}
                  >
                    <span className="w-14 shrink-0">
                      <Flag country={c} alt="" className="sticker-flat rounded" />
                    </span>
                    {c.nameEs}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </details>
  )
}
