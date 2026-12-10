export const MEXICO_AREA_KM2 = 1_964_375

export type AreaComparison =
  | { kind: 'same-country' }
  | { kind: 'similar' }
  | { kind: 'bigger'; times: number }
  | { kind: 'smaller'; times: number }

/** Compara el área con México. `times` ya viene redondeado para decirlo en voz alta. */
export function compareAreaWithMexico(areaKm2: number, iso2?: string): AreaComparison {
  if (iso2 === 'MX') return { kind: 'same-country' }
  const ratio = areaKm2 / MEXICO_AREA_KM2
  if (ratio >= 0.9 && ratio <= 1.1) return { kind: 'similar' }
  if (ratio > 1) return { kind: 'bigger', times: roundTimes(ratio) }
  return { kind: 'smaller', times: roundTimes(1 / ratio) }
}

function roundTimes(n: number): number {
  if (n < 10) return Math.round(n * 10) / 10
  return Math.round(n)
}

const numberFormat = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 1 })

export function describeAreaComparison(c: AreaComparison): string {
  switch (c.kind) {
    case 'same-country':
      return 'Este es nuestro país.'
    case 'similar':
      return 'Es casi del mismo tamaño que México.'
    case 'bigger':
      return `Es ${numberFormat.format(c.times)} ${c.times === 1 ? 'vez' : 'veces'} más grande que México.`
    case 'smaller':
      return `México es ${numberFormat.format(c.times)} ${c.times === 1 ? 'vez' : 'veces'} más grande que este país.`
  }
}
