/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Reservada para un futuro proveedor de Google Maps. Hoy no se usa. */
  readonly VITE_GOOGLE_MAPS_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
