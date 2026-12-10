export type ButtonVariant = 'primary' | 'secondary'

const base =
  'inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl px-6 py-3 text-lg font-extrabold ' +
  'sticker select-none no-underline motion-safe:transition-transform ' +
  'active:translate-x-1 active:translate-y-1 active:shadow-none ' +
  'disabled:translate-x-0 disabled:translate-y-0 disabled:opacity-60 disabled:shadow-[4px_4px_0_var(--color-ink)]'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-paper hover:bg-[#2a3763]',
  secondary: 'bg-white text-ink hover:bg-[#f3ead6]',
}

/** Clases de un botón táctil de al menos 56 px. Sirve para <button>, <a> y <Link>. */
export function buttonClasses(variant: ButtonVariant = 'secondary', extra = ''): string {
  return `${base} ${variants[variant]} ${extra}`.trim()
}
