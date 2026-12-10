const chipBase =
  'inline-flex min-h-14 items-center gap-2 rounded-full px-5 text-lg font-extrabold select-none ' +
  'motion-safe:transition-transform active:translate-x-0.5 active:translate-y-0.5'

/** Clases de un chip táctil: la calcomanía se levanta cuando está elegido. */
export function chipClass(selected: boolean): string {
  return `${chipBase} ${selected ? 'sticker -translate-x-0.5 -translate-y-0.5' : 'sticker-flat'}`
}
