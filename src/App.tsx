import { countries } from './data/countries.ts'

/**
 * Página temporal de la Fase 1: sirve para revisar los datos generados.
 * Se reemplaza por Explorar y Ficha de país en la Fase 2.
 */
export default function App() {
  return (
    <>
      <header className="border-b border-slate-300 px-4 py-4 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Banderas del Mundo</h1>
        <p className="mt-1 text-base text-slate-700">
          Revisión de datos de la Fase 1: {countries.length} países. Pantalla temporal.
        </p>
      </header>
      <main className="px-4 py-6 sm:px-6">
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-4">
          {countries.map((c) => (
            <li key={c.iso2} className="rounded-lg border border-slate-300 bg-white p-3">
              <img
                src={c.flag.svg}
                alt={`Bandera de ${c.nameEs}`}
                width={160}
                height={120}
                loading="lazy"
                className="aspect-[4/3] w-full rounded border border-slate-200 object-cover"
              />
              <p className="mt-2 text-base font-bold text-slate-900">{c.nameEs}</p>
              <p className="text-sm text-slate-700">{c.capitalEs}</p>
              <p className="text-sm text-slate-700">{c.flag.colors.map((k) => k.name).join(', ')}</p>
            </li>
          ))}
        </ul>
      </main>
    </>
  )
}
