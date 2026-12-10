import { flagUrl } from '../lib/flagUrl.ts'
import type { Country } from '../types/country.ts'

interface FlagProps {
  country: Country
  /** Texto alternativo. Usa "" cuando el nombre del país ya está escrito al lado. */
  alt?: string
  className?: string
  eager?: boolean
}

/** Las banderas son 4:3; las dimensiones fijas evitan saltos de diseño al cargar. */
export function Flag({ country, alt, className = '', eager = false }: FlagProps) {
  return (
    <img
      src={flagUrl(country)}
      alt={alt ?? `Bandera de ${country.nameEs}`}
      width={640}
      height={480}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      className={`aspect-[4/3] w-full bg-white object-cover ${className}`}
    />
  )
}
