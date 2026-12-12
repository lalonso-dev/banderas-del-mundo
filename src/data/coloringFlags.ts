import raw from './coloring-flags.json'
import type { ColoringFlag } from '../types/coloring.ts'

/** Banderas de franjas completas que se pueden colorear. */
export const coloringFlags = raw as ColoringFlag[]
