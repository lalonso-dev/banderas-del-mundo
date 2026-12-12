import { Link } from 'react-router-dom'
import { Flag } from '../../components/Flag.tsx'
import { CONTINENTS } from '../../lib/continents.ts'
import type { ContinentStamps } from './logic.ts'

/** Pasaporte: una página por continente. Cada país visitado deja su sello; los demás son huecos vacíos. */
export function Passport({ groups }: { groups: ContinentStamps[] }) {
  return (
    <div className="grid gap-8">
      {groups.map((group) => {
        const info = CONTINENTS[group.continent]
        const headingId = `pasaporte-${group.continent}`
        return (
          <section key={group.continent} aria-labelledby={headingId}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <h3
                id={headingId}
                className="sticker-flat rounded-full px-5 py-2 text-2xl font-black"
                style={{ backgroundColor: info.color }}
              >
                {info.nameEs}
              </h3>
              <p className="text-xl font-extrabold">
                {group.found} de {group.countries.length}
              </p>
            </div>
            <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-3">
              {group.countries.map((country) => (
                <li key={country.iso2}>
                  {group.discovered.has(country.iso2) ? (
                    <Link
                      to={`/pais/${country.iso2}`}
                      className="sticker-flat flex h-full min-h-[6.5rem] flex-col items-center justify-center gap-1 rounded-2xl p-1.5 text-center no-underline"
                      style={{ backgroundColor: info.color }}
                    >
                      <Flag country={country} alt="" className="sticker-flat rounded-md" />
                      <span className="text-[0.8rem] leading-tight font-extrabold [overflow-wrap:anywhere] hyphens-auto">{country.nameEs}</span>
                    </Link>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="block h-full min-h-[6.5rem] rounded-2xl border-[3px] border-dashed border-ink/30"
                    />
                  )}
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
