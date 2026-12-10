import type { FlagColor } from '../../types/country.ts'

export function ColorPalette({ colors }: { colors: FlagColor[] }) {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-5">
      {colors.map((c) => (
        <li key={c.name} className="flex w-24 flex-col items-center gap-2">
          <span className="sticker block h-20 w-20 rounded-full" style={{ backgroundColor: c.hex }} aria-hidden="true" />
          <span className="text-xl font-extrabold capitalize">{c.name}</span>
        </li>
      ))}
    </ul>
  )
}
