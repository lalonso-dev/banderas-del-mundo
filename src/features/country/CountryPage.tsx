import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Flag } from '../../components/Flag.tsx'
import { ChevronLeftIcon, PinIcon } from '../../components/Icons.tsx'
import { StateMessage } from '../../components/StateMessage.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { countryByIso2 } from '../../data/countries.ts'
import { compareAreaWithMexico, describeAreaComparison } from '../../lib/area.ts'
import { CONTINENTS } from '../../lib/continents.ts'
import { useDocumentTitle } from '../../lib/useDocumentTitle.ts'
import { progress } from '../../state/progress.ts'
import { ColorPalette } from './ColorPalette.tsx'
import { MiniMap } from './MiniMap.tsx'
import { SpeakButton } from './SpeakButton.tsx'

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b-2 border-ink/20 py-3">
      <dt className="text-lg text-ink-soft">{label}</dt>
      <dd className="text-2xl font-extrabold">{children}</dd>
    </div>
  )
}

export default function CountryPage() {
  const { iso2 = '' } = useParams()
  const navigate = useNavigate()
  const country = countryByIso2.get(iso2.toUpperCase())
  useDocumentTitle(country?.nameEs ?? 'País no encontrado')

  useEffect(() => {
    if (country) progress.markDiscovered(country.iso2)
  }, [country])

  if (!country) {
    return (
      <StateMessage
        role="alert"
        title="No encontré ese país"
        action={
          <Link to="/" className={buttonClasses('primary')}>
            Ver todas las banderas
          </Link>
        }
      >
        Prueba buscando su nombre en la lista de banderas.
      </StateMessage>
    )
  }

  const continent = CONTINENTS[country.continent]
  const neighbors = country.borders.map((b) => countryByIso2.get(b)).filter((c) => c !== undefined)
  const [lat, lng] = country.latlng
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
  const hasHistory = ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0

  return (
    <article>
      <Link
        to="/"
        onClick={(e) => {
          if (hasHistory) {
            e.preventDefault()
            navigate(-1)
          }
        }}
        className="inline-flex min-h-14 items-center gap-1 text-xl font-extrabold no-underline hover:underline"
      >
        <ChevronLeftIcon className="h-6 w-6" />
        {hasHistory ? 'Volver' : 'Todas las banderas'}
      </Link>

      <header className="mt-2 grid items-center gap-6 md:grid-cols-2 md:gap-10">
        <Flag country={country} eager className="rounded-2xl border-4 border-ink shadow-[8px_8px_0_var(--color-ink)]" />
        <div>
          <h1 className="text-5xl leading-none font-black sm:text-6xl">{country.nameEs}</h1>
          {country.nameOfficialEs !== country.nameEs && <p className="mt-2 text-lg text-ink-soft">{country.nameOfficialEs}</p>}
          <Link
            to={`/?continente=${country.continent}`}
            className="sticker-flat mt-4 inline-flex min-h-14 items-center rounded-full px-5 text-lg font-extrabold no-underline"
            style={{ backgroundColor: continent.color }}
          >
            {continent.nameEs}
            <span className="sr-only">: ver las banderas de este continente</span>
          </Link>
          <div className="mt-6">
            <SpeakButton text={country.nameEs} />
          </div>
        </div>
      </header>

      <section aria-labelledby="colores" className="mt-12">
        <h2 id="colores" className="text-3xl font-black">
          Colores de la bandera
        </h2>
        <div className="mt-4">
          <ColorPalette colors={country.flag.colors} />
        </div>
      </section>

      <section aria-labelledby="donde" className="mt-12">
        <h2 id="donde" className="text-3xl font-black">
          Dónde está
        </h2>
        <div className="mt-4">
          <MiniMap country={country} />
        </div>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses('secondary', 'mt-5')}
        >
          <PinIcon className="h-6 w-6" />
          Ver en Google Maps
          <span className="sr-only"> (se abre en otra pestaña)</span>
        </a>
      </section>

      <section aria-labelledby="datos" className="mt-12">
        <h2 id="datos" className="text-3xl font-black">
          Datos del país
        </h2>
        <dl className="mt-2 max-w-2xl">
          <Fact label="Capital">{country.capitalEs}</Fact>
          <Fact label="Continente">{continent.nameEs}</Fact>
          <Fact label={country.languagesEs.length > 1 ? 'Idiomas' : 'Idioma'}>{country.languagesEs.join(', ')}</Fact>
          <Fact label={country.currencyEs.length > 1 ? 'Monedas' : 'Moneda'}>
            {country.currencyEs.map((c) => c.name).join(', ') || 'Sin dato'}
          </Fact>
        </dl>
        <p className="sticker mt-6 max-w-2xl rounded-3xl p-5 text-2xl leading-snug font-extrabold" style={{ backgroundColor: continent.color }}>
          {describeAreaComparison(compareAreaWithMexico(country.areaKm2, country.iso2))}
        </p>
      </section>

      <section aria-labelledby="vecinos" className="mt-12">
        <h2 id="vecinos" className="text-3xl font-black">
          Países vecinos
        </h2>
        {neighbors.length === 0 ? (
          <p className="mt-3 max-w-2xl text-xl text-ink-soft">No tiene vecinos por tierra: no comparte frontera con otros países.</p>
        ) : (
          <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-5">
            {neighbors.map((n) => (
              <li key={n.iso2}>
                <Link
                  to={`/pais/${n.iso2}`}
                  className="flex h-full flex-col gap-2 rounded-2xl no-underline motion-safe:transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
                >
                  <Flag country={n} alt="" className="sticker-flat rounded-lg" />
                  <span className="text-lg leading-tight font-extrabold">{n.nameEs}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  )
}
