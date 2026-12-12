/**
 * Banderas de franjas que se dejan fuera del juego de colorear porque su color cae entre dos nombres
 * del juego y un niño podría elegir el "equivocado" aunque tenga razón. Una decisión de curaduría:
 * se revisa a mano, no se calcula.
 */
export const COLORING_EXCLUDE: Record<string, string> = {
  AM: 'La franja naranja (#f2a800) se parece al amarillo.',
  EE: 'El azul (#0072ce) cae entre azul y celeste.',
  GA: 'El azul (#3a75c4) cae entre azul y celeste.',
  SL: 'El azul (#0072c6) cae entre azul y celeste.',
}
