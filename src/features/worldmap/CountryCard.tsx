import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Flag } from '../../components/Flag.tsx'
import { CloseIcon, SpeakerIcon } from '../../components/Icons.tsx'
import { buttonClasses } from '../../components/buttons.ts'
import { CONTINENTS } from '../../lib/continents.ts'
import { useSpeech } from '../../lib/speech.ts'
import type { Country } from '../../types/country.ts'

interface CountryCardProps {
  country: Country
  onClose: () => void
}

/** Tarjeta del país tocado en el mapa: bandera, nombre y el camino a su ficha. */
export function CountryCard({ country, onClose }: CountryCardProps) {
  const { supported, speaking, speak } = useSpeech()
  const continent = CONTINENTS[country.continent]
  const ref = useRef<HTMLElement>(null)

  // La tarjeta va debajo del mapa: si quedó fuera de la pantalla, se acerca lo justo para verla.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ref.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
  }, [])

  return (
    <section
      ref={ref}
      aria-label={`País elegido: ${country.nameEs}`}
      className="sticker rounded-3xl p-3 sm:p-4"
      style={{ backgroundColor: continent.color }}
    >
      <div className="flex items-center gap-3">
        <div className="w-24 shrink-0">
          <Flag country={country} alt="" className="sticker-flat rounded-lg" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl leading-tight font-black">{country.nameEs}</h2>
          <p className="text-base leading-tight font-bold">Capital: {country.capitalEs}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar la tarjeta"
          className="sticker-flat flex h-12 w-12 shrink-0 items-center justify-center self-start rounded-full bg-white"
        >
          <CloseIcon className="h-6 w-6" />
        </button>
      </div>
      <div className="mt-3 flex gap-3">
        <Link to={`/pais/${country.iso2}`} className={buttonClasses('primary', 'flex-1')}>
          Ver ficha
          <span className="sr-only"> de {country.nameEs}</span>
        </Link>
        {supported && (
          <button
            type="button"
            onClick={() => speak(country.nameEs)}
            aria-label={speaking ? 'Escuchando' : `Escuchar el nombre de ${country.nameEs}`}
            className={buttonClasses('secondary', 'w-14 shrink-0 px-0!')}
          >
            <SpeakerIcon className="h-7 w-7" />
          </button>
        )}
      </div>
    </section>
  )
}
