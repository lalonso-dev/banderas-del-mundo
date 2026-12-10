import { CheckIcon, StarIcon } from '../../components/Icons.tsx'
import { COLOR_SWATCH, CONTINENT_LIST } from '../../lib/continents.ts'
import { COLOR_NAMES, type ColorName, type ContinentId } from '../../types/country.ts'

const chipBase =
  'inline-flex min-h-14 items-center gap-2 rounded-full px-5 text-lg font-extrabold select-none ' +
  'motion-safe:transition-transform active:translate-x-0.5 active:translate-y-0.5'

function chipClass(selected: boolean): string {
  return `${chipBase} ${selected ? 'sticker -translate-x-0.5 -translate-y-0.5' : 'sticker-flat'}`
}

export function SearchField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <label htmlFor="buscar" className="block text-lg font-extrabold">
        Buscar por nombre
      </label>
      <input
        id="buscar"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        placeholder="Por ejemplo: Japón"
        className="sticker-flat mt-1 min-h-14 w-full max-w-md rounded-2xl bg-white px-4 text-xl font-bold placeholder:font-semibold placeholder:text-ink-soft"
      />
    </div>
  )
}

export function ContinentChips({
  value,
  onChange,
}: {
  value: ContinentId | null
  onChange: (value: ContinentId | null) => void
}) {
  return (
    <fieldset>
      <legend className="text-lg font-extrabold">Continente</legend>
      <div className="mt-2 flex flex-wrap gap-3">
        <button type="button" aria-pressed={value === null} onClick={() => onChange(null)} className={`${chipClass(value === null)} bg-white`}>
          {value === null && <CheckIcon className="h-5 w-5" />}
          Todos
        </button>
        {CONTINENT_LIST.map((c) => {
          const selected = value === c.id
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(selected ? null : c.id)}
              className={chipClass(selected)}
              style={{ backgroundColor: c.color }}
            >
              {selected && <CheckIcon className="h-5 w-5" />}
              {c.nameEs}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

/** Sobre estos colores la marca de selección va en tinta; sobre el resto, en blanco. */
const LIGHT_SWATCHES = new Set<ColorName>(['blanco', 'amarillo', 'celeste', 'rosa', 'naranja'])

export function ColorFilter({ value, onChange }: { value: ColorName | null; onChange: (value: ColorName | null) => void }) {
  return (
    <fieldset>
      <legend className="text-lg font-extrabold">Color de la bandera</legend>
      <div className="mt-2 flex flex-wrap gap-x-2 gap-y-3">
        {COLOR_NAMES.map((name) => {
          const selected = value === name
          return (
            <button
              key={name}
              type="button"
              aria-pressed={selected}
              aria-label={`Con ${name}`}
              onClick={() => onChange(selected ? null : name)}
              className="flex min-h-14 w-[4.5rem] flex-col items-center gap-1 rounded-2xl py-1"
            >
              <span
                className={`relative flex h-12 w-12 items-center justify-center rounded-full motion-safe:transition-transform ${selected ? 'sticker -translate-x-0.5 -translate-y-0.5' : 'sticker-flat'}`}
                style={{ backgroundColor: COLOR_SWATCH[name] }}
              >
                {selected && <CheckIcon className={`h-7 w-7 ${LIGHT_SWATCHES.has(name) ? 'text-ink' : 'text-white'}`} />}
              </span>
              <span aria-hidden="true" className={`text-base capitalize ${selected ? 'font-black underline decoration-4 underline-offset-4' : 'font-bold'}`}>
                {name}
              </span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function StarsToggle({ value, onChange }: { value: boolean; onChange: (value: boolean) => void }) {
  return (
    <button type="button" aria-pressed={value} onClick={() => onChange(!value)} className={`${chipClass(value)} bg-white`}>
      {value ? <CheckIcon className="h-5 w-5" /> : <StarIcon className="h-5 w-5" />}
      Con estrellas
    </button>
  )
}
