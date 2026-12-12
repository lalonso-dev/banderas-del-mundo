/**
 * Genera los datos de la app a partir de datasets abiertos:
 *   - src/data/countries.json        (world-countries, ODbL-1.0)
 *   - src/data/coloring-flags.json   (franjas de las banderas simples, para el juego de colorear)
 *   - public/flags/4x3/<iso2>.svg    (flag-icons, MIT)
 *   - public/geo/world.topo.json     (world-atlas 50m, Natural Earth)
 * Uso: npm run data:build
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Topology } from 'topojson-specification'
import type { Country } from '../src/types/country.ts'
import { CAPITALS_ES } from './data/capitals-es.ts'
import { continentOf } from './data/continents.ts'
import { FLAGS_WITH_STARS } from './data/flag-features.ts'
import { analyzeFlag } from './lib/flags.ts'
import { trimTopology } from './lib/geo.ts'
import type { ColoringFlag } from '../src/types/coloring.ts'
import { COLORING_EXCLUDE } from './data/coloring-exclude.ts'
import { extractStripes, toColoringFlag } from './lib/stripes.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)

interface RawCountry {
  name: { common: string; official: string }
  cca2: string
  cca3: string
  ccn3: string
  unMember: boolean
  region: string
  subregion: string
  latlng: [number, number]
  area: number
  borders: string[]
  capital: string[]
  languages?: Record<string, string>
  currencies?: Record<string, { name: string }>
  translations: Record<string, { official: string; common: string }>
}

/** Países incluidos: miembros de la ONU según el dataset (incluye a Ciudad del Vaticano) más Palestina. */
const EXTRA_INCLUDED = new Set(['PS'])
export const isIncluded = (c: Pick<RawCountry, 'unMember' | 'cca2'>) => c.unMember || EXTRA_INCLUDED.has(c.cca2)

/** Nombres donde ICU da una forma poco usada en México o políticamente ambigua. */
const NAME_OVERRIDES: Record<string, string> = {
  CI: 'Costa de Marfil',
  MM: 'Myanmar',
  PS: 'Palestina',
}

/** Idiomas que ICU no conoce (devuelve el código). */
const LANGUAGE_OVERRIDES: Record<string, string> = {
  bar: 'alemán austro-bávaro',
  bjz: 'criollo beliceño',
  zdj: 'comorense',
  hif: 'hindi fiyiano',
  pov: 'criollo de Alta Guinea',
  jam: 'patois jamaiquino',
  lao: 'lao',
  ber: 'bereber',
  hgm: 'joisán',
  kwn: 'kwangali',
  smi: 'sami',
  nzs: 'lengua de señas de Nueva Zelanda',
  bwg: 'chibarwe',
  kck: 'kalanga',
  khi: 'joisán',
  ndc: 'ndau',
  toi: 'tonga',
  zib: 'lengua de señas de Zimbabue',
}

export interface BuildReport {
  count: number
  languageFallbacks: string[]
  missingPolygon: string[]
  anonymousGeometries: string[]
  noColors: string[]
  transcontinental: string[]
}

const TRANSCONTINENTAL = ['RU', 'TR', 'CY', 'GE', 'AM', 'AZ', 'KZ', 'EG']

export function buildCountries(raw: RawCountry[], missingPolygon: Set<string>, svgFor: (iso2: string) => string) {
  const included = raw.filter(isIncluded)
  const iso3ToIso2 = new Map(included.map((c) => [c.cca3, c.cca2]))
  const regionNames = new Intl.DisplayNames(['es-MX'], { type: 'region' })
  const languageNames = new Intl.DisplayNames(['es-MX'], { type: 'language' })
  const currencyNames = new Intl.DisplayNames(['es-MX'], { type: 'currency' })
  const collator = new Intl.Collator('es-MX')
  const report: Pick<BuildReport, 'languageFallbacks' | 'noColors'> = { languageFallbacks: [], noColors: [] }

  const countries: Country[] = included.map((c) => {
    const capitalEs = CAPITALS_ES[c.cca2]
    if (!capitalEs) throw new Error(`Falta capitalEs para ${c.cca2}`)

    const nameEs = NAME_OVERRIDES[c.cca2] ?? regionNames.of(c.cca2) ?? c.translations.spa?.common ?? c.name.common
    const languagesEs = Object.entries(c.languages ?? {}).map(([code, english]) => {
      const override = LANGUAGE_OVERRIDES[code]
      if (override) return override
      const es = languageNames.of(code)
      if (!es || es.toLowerCase() === code.toLowerCase()) {
        report.languageFallbacks.push(`${c.cca2}:${code}=${english}`)
        return english
      }
      return es
    })

    const analysis = analyzeFlag(svgFor(c.cca2))
    if (analysis.colors.length === 0) report.noColors.push(c.cca2)

    return {
      iso2: c.cca2,
      iso3: c.cca3,
      ccn3: c.ccn3,
      nameEs,
      nameOfficialEs: c.translations.spa?.official ?? nameEs,
      capitalEs,
      continent: continentOf(c.cca2, c.region, c.subregion),
      region: c.region,
      subregion: c.subregion,
      latlng: c.latlng,
      areaKm2: c.area,
      borders: c.borders.map((b) => iso3ToIso2.get(b)).filter((x): x is string => Boolean(x)).sort(),
      languagesEs,
      currencyEs: Object.keys(c.currencies ?? {}).map((code) => ({ code, name: currencyNames.of(code) ?? code })),
      flag: {
        svg: `/flags/4x3/${c.cca2.toLowerCase()}.svg`,
        colors: analysis.colors,
        hasStars: FLAGS_WITH_STARS.has(c.cca2),
        coloring: analysis.coloring,
      },
      geo: { hasPolygon: !missingPolygon.has(c.cca2) },
    }
  })

  countries.sort((a, b) => collator.compare(a.nameEs, b.nameEs))
  return { countries, report }
}

/** Banderas de franjas completas que sirven para el juego de colorear, en orden alfabético por país. */
export function buildColoringFlags(countries: readonly Country[], svgFor: (iso2: string) => string): ColoringFlag[] {
  const out: ColoringFlag[] = []
  for (const c of countries) {
    if (c.iso2 in COLORING_EXCLUDE) continue
    const stripes = extractStripes(svgFor(c.iso2))
    const flag = stripes && toColoringFlag(c.iso2, stripes)
    if (flag) out.push(flag)
  }
  return out
}

function main() {
  const raw = require('world-countries') as RawCountry[]
  const atlas = require('world-atlas/countries-50m.json') as Topology
  const flagsSrc = join(ROOT, 'node_modules/flag-icons/flags/4x3')
  const flagsOut = join(ROOT, 'public/flags/4x3')
  const geoOut = join(ROOT, 'public/geo')
  const dataOut = join(ROOT, 'src/data')
  for (const dir of [flagsOut, geoOut, dataOut]) mkdirSync(dir, { recursive: true })

  const included = raw.filter(isIncluded)
  const trimmed = trimTopology(atlas, new Map(included.map((c) => [c.ccn3, c.cca2])))
  const missing = new Set(trimmed.missing)

  const { countries, report } = buildCountries(raw, missing, (iso2) =>
    readFileSync(join(flagsSrc, `${iso2.toLowerCase()}.svg`), 'utf8'),
  )

  for (const c of countries) copyFileSync(join(flagsSrc, `${c.iso2.toLowerCase()}.svg`), join(flagsOut, `${c.iso2.toLowerCase()}.svg`))
  writeFileSync(join(geoOut, 'world.topo.json'), JSON.stringify(trimmed.topology))
  writeFileSync(join(dataOut, 'countries.json'), JSON.stringify(countries, null, 1) + '\n')
  const coloring = buildColoringFlags(countries, (iso2) => readFileSync(join(flagsSrc, `${iso2.toLowerCase()}.svg`), 'utf8'))
  writeFileSync(join(dataOut, 'coloring-flags.json'), JSON.stringify(coloring) + '\n')
  console.log(`Banderas de franjas para colorear: ${coloring.length}`)

  const full: BuildReport = {
    count: countries.length,
    languageFallbacks: report.languageFallbacks,
    noColors: report.noColors,
    missingPolygon: trimmed.missing,
    anonymousGeometries: trimmed.anonymous,
    transcontinental: TRANSCONTINENTAL.map((iso2) => {
      const c = countries.find((x) => x.iso2 === iso2)
      return `${iso2} ${c?.nameEs} -> ${c?.continent}`
    }),
  }
  const simple = countries.filter((c) => c.flag.coloring.simple).length
  console.log(`Países: ${full.count}  |  banderas simples para colorear: ${simple}`)
  console.log(`Sin polígono en 50m (${full.missingPolygon.length}, se dibujan como círculo): ${full.missingPolygon.join(' ')}`)
  console.log(`Geometrías del atlas sin id (descartadas): ${full.anonymousGeometries.join(', ') || 'ninguna'}`)
  console.log(`Idiomas sin traducción ICU: ${full.languageFallbacks.join(', ') || 'ninguno'}`)
  console.log(`Banderas sin color: ${full.noColors.join(' ') || 'ninguna'}`)
  console.log('Casos transcontinentales:\n  ' + full.transcontinental.join('\n  '))
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
