interface IconProps {
  className?: string
}

const base = { viewBox: '0 0 24 24', 'aria-hidden': true, focusable: false, fill: 'none', stroke: 'currentColor', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** Bocina: el botón que lee el nombre en voz alta. */
export function SpeakerIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </svg>
  )
}

/** Estrella: filtro de banderas que tienen estrellas. */
export function StarIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="m12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6-4.4-4.2 6-.8L12 3.5Z" fill="currentColor" />
    </svg>
  )
}

/** Marca de selección. */
export function CheckIcon({ className }: IconProps) {
  return (
    <svg {...base} strokeWidth={3.5} className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

/** Chincheta de mapa: abre el lugar en Google Maps. */
export function PinIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11Z" fill="currentColor" />
      <circle cx="12" cy="10" r="2.3" fill="var(--color-paper)" stroke="none" />
    </svg>
  )
}

/** Volver a la lista. */
export function ChevronLeftIcon({ className }: IconProps) {
  return (
    <svg {...base} strokeWidth={3.5} className={className}>
      <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />
    </svg>
  )
}

/** Banderín: activa las banderas sobre el mapa. */
export function FlagIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M6 21V4" />
      <path d="M6 5h12l-2.5 4 2.5 4H6" fill="currentColor" />
    </svg>
  )
}

/** Cerrar una tarjeta. */
export function CloseIcon({ className }: IconProps) {
  return (
    <svg {...base} strokeWidth={3.5} className={className}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}

/** Lista: abre la lista para elegir un país sin usar el mapa. */
export function ListIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M8.5 6.5H20M8.5 12H20M8.5 17.5H20" />
      <circle cx="4.5" cy="6.5" r="1" fill="currentColor" />
      <circle cx="4.5" cy="12" r="1" fill="currentColor" />
      <circle cx="4.5" cy="17.5" r="1" fill="currentColor" />
    </svg>
  )
}

/** Bocina tachada: sonido apagado. */
export function SpeakerOffIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor" />
      <path d="m16 9.5 5 5M21 9.5l-5 5" />
    </svg>
  )
}

/** Flecha que avanza. */
export function ArrowRightIcon({ className }: IconProps) {
  return (
    <svg {...base} strokeWidth={3.5} className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

/** Globo: la sección del mapa del mundo. */
export function GlobeIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="3.8" ry="9" />
      <path d="M3 12h18" />
    </svg>
  )
}

/** Pieza de rompecabezas: la sección de juegos. */
export function PuzzleIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M5 8.5h4.2a2.3 2.3 0 1 1 4.6 0H18v4.2a2.3 2.3 0 1 1 0 4.6V20H5V8.5Z" />
    </svg>
  )
}
