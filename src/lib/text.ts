/** Minúsculas y sin acentos, para buscar "mexico" y encontrar "México". */
export function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}
