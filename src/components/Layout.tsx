import { Link, Outlet, ScrollRestoration } from 'react-router-dom'

export function Layout() {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only rounded-xl bg-ink px-5 py-3 text-lg font-extrabold text-paper focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50"
      >
        Saltar al contenido
      </a>
      <header className="border-b-[3px] border-ink bg-white">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-2 sm:px-6">
          {/* Nombre del producto como texto: el logo definitivo está pendiente de definir. */}
          <Link to="/" className="inline-flex min-h-14 items-center text-2xl font-black tracking-tight sm:text-3xl">
            Banderas del Mundo
          </Link>
        </div>
      </header>
      <main id="contenido" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-16 pt-6 outline-none sm:px-6">
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  )
}
