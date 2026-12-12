import type { ReactNode } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router-dom'
import { FlagIcon, GlobeIcon, PuzzleIcon, StarIcon } from './Icons.tsx'

/**
 * En teléfono las cuatro secciones son pestañas con ícono y nombre debajo, en una sola fila.
 * Desde `sm` vuelven a ser píldoras solo con texto.
 */
const navLink = ({ isActive }: { isActive: boolean }) =>
  'flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[0.8rem] leading-none font-extrabold no-underline ' +
  'sm:inline-flex sm:min-h-14 sm:flex-row sm:rounded-full sm:px-5 sm:text-lg ' +
  `sticker-flat ${isActive ? 'bg-ink text-paper' : 'bg-white'}`

function NavItem({ to, end, icon, children }: { to: string; end?: boolean; icon: ReactNode; children: string }) {
  return (
    <NavLink to={to} end={end} className={navLink}>
      <span className="sm:hidden">{icon}</span>
      {children}
    </NavLink>
  )
}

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
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 py-2 sm:px-6">
          {/* Nombre del producto como texto: el logo definitivo está pendiente de definir. */}
          <Link to="/" className="inline-flex min-h-14 items-center text-2xl font-black tracking-tight sm:text-3xl">
            Banderas del Mundo
          </Link>
          <nav aria-label="Secciones" className="grid w-full grid-cols-4 gap-2 pb-2 sm:flex sm:w-auto sm:gap-3 sm:pb-0">
            <NavItem to="/" end icon={<FlagIcon className="h-6 w-6" />}>
              Banderas
            </NavItem>
            <NavItem to="/mapa" icon={<GlobeIcon className="h-6 w-6" />}>
              Mapa
            </NavItem>
            <NavItem to="/juegos" icon={<PuzzleIcon className="h-6 w-6" />}>
              Juegos
            </NavItem>
            <NavItem to="/progreso" icon={<StarIcon className="h-6 w-6" />}>
              Progreso
            </NavItem>
          </nav>
        </div>
      </header>
      <main id="contenido" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-16 pt-6 outline-none sm:px-6">
        <Outlet />
      </main>
      {/* La licencia ODbL de los datos de países pide atribución visible. Texto plano: la app no enlaza a sitios externos. */}
      <footer className="mx-auto max-w-6xl px-4 pb-10 text-base text-ink-soft sm:px-6">
        <p>
          Datos de países: mledoze/countries (ODbL). Mapas: Natural Earth. Banderas: flag-icons (MIT).
        </p>
      </footer>
      {/* Clave por ruta: elegir un país o un filtro cambia la URL pero no debe mandar la página arriba. */}
      <ScrollRestoration getKey={(location) => location.pathname} />
    </>
  )
}
