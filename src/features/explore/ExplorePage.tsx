import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Flag } from '../../components/Flag.tsx'
import { StateMessage } from '../../components/StateMessage.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { countries } from '../../data/countries.ts'
import { CONTINENTS, isContinentId } from '../../lib/continents.ts'
import { useDocumentTitle } from '../../lib/useDocumentTitle.ts'
import { COLOR_NAMES, type ColorName } from '../../types/country.ts'
import { ColorFilter, ContinentChips, SearchField, StarsToggle } from './Filters.tsx'
import { filterCountries, hasActiveFilters, NO_FILTERS, type ExploreFilters } from './filter.ts'

function readFilters(params: URLSearchParams): ExploreFilters {
  const continent = params.get('continente')
  const color = params.get('color')
  return {
    query: params.get('q') ?? '',
    continent: isContinentId(continent) ? continent : null,
    color: COLOR_NAMES.includes(color as ColorName) ? (color as ColorName) : null,
    stars: params.get('estrellas') === '1',
  }
}

function writeFilters(f: ExploreFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (f.query) params.set('q', f.query)
  if (f.continent) params.set('continente', f.continent)
  if (f.color) params.set('color', f.color)
  if (f.stars) params.set('estrellas', '1')
  return params
}

export default function ExplorePage() {
  useDocumentTitle('Elige una bandera')
  const [params, setParams] = useSearchParams()
  // El texto vive en estado local para que escribir nunca pierda letras; la URL lo sigue con una pausa corta.
  const [text, setText] = useState(() => params.get('q') ?? '')
  const filters = useMemo(() => ({ ...readFilters(params), query: text }), [params, text])
  const results = useMemo(() => filterCountries(countries, filters), [filters])
  const active = hasActiveFilters(filters)

  useEffect(() => {
    const timer = setTimeout(() => {
      if ((params.get('q') ?? '') !== text) setParams(writeFilters({ ...readFilters(params), query: text }), { replace: true })
    }, 250)
    return () => clearTimeout(timer)
  }, [text, params, setParams])

  const update = (patch: Partial<Omit<ExploreFilters, 'query'>>) => setParams(writeFilters({ ...filters, ...patch }))
  const clearFilters = () => {
    setText('')
    setParams(writeFilters(NO_FILTERS))
  }

  return (
    <div>
      <h1 className="text-4xl font-black sm:text-5xl">Elige una bandera</h1>
      <p className="mt-2 text-xl text-ink-soft">Toca una bandera para conocer su país.</p>

      <div className="mt-6 grid gap-6">
        <SearchField value={text} onChange={setText} />
        <ContinentChips value={filters.continent} onChange={(continent) => update({ continent })} />
        <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
          <ColorFilter value={filters.color} onChange={(color) => update({ color })} />
          <fieldset>
            <legend className="text-lg font-extrabold">Detalles</legend>
            <div className="mt-2">
              <StarsToggle value={filters.stars} onChange={(stars) => update({ stars })} />
            </div>
          </fieldset>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <p role="status" className="text-xl font-extrabold">
          {results.length === countries.length
            ? `${countries.length} banderas`
            : `${results.length} de ${countries.length} banderas`}
        </p>
        {active && results.length > 0 && (
          <button type="button" onClick={clearFilters} className={buttonClasses('secondary', 'min-h-14 text-base')}>
            Quitar filtros
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <StateMessage
          title="No hay banderas así"
          action={
            <button type="button" onClick={clearFilters} className={buttonClasses('primary')}>
              Quitar filtros
            </button>
          }
        >
          Prueba con otro nombre, o quita un filtro para ver más banderas.
        </StateMessage>
      ) : (
        <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-5">
          {results.map((c, i) => (
            <li key={c.iso2}>
              <Link
                to={`/pais/${c.iso2}`}
                className="sticker flex h-full flex-col gap-2 rounded-3xl p-2.5 pb-3 no-underline motion-safe:transition-transform hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none"
                style={{ backgroundColor: CONTINENTS[c.continent].color }}
              >
                <Flag country={c} alt="" eager={i < 8} className="sticker-flat rounded-lg" />
                <span className="px-1 text-lg leading-tight font-extrabold">{c.nameEs}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
