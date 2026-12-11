# MEMORIA del proyecto: Banderas del Mundo

Archivo de traspaso para no perder contexto al compactar la conversación. Es la fuente de verdad del estado del trabajo. `CLAUDE.md` guarda las convenciones del código; este archivo guarda el estado, las decisiones y lo que sigue.

## Cómo usar este archivo

- **Cuando el usuario diga "compacta la conversación":** antes de compactar, actualizar este archivo (secciones "Estado actual", "Decisiones nuevas", "Pendientes" y "Siguiente paso"), hacer commit y confirmar que quedó guardado.
- **Cuando el usuario diga "dónde quedamos":** leer este archivo completo, correr `git log --oneline -10` y `git status --short`, y responder con: fase actual, último commit, qué está hecho, qué falta y cuál es el siguiente paso propuesto. Después esperar la confirmación del usuario.
- Mantenerlo corto y exacto. Si algo cambia, corregirlo en su lugar en vez de agregar notas contradictorias.

## Resumen del proyecto

App web educativa (PWA) para que el hijo del usuario aprenda las banderas del mundo. Español de México, táctil, poco texto, visual. Sin backend, sin login, sin analytics, sin anuncios. Único enlace externo: "Ver en Google Maps". El usuario es desarrollador web (usa Tailwind), quiere código limpio y tipado.

Carpeta: `/Users/alberto/dev-apps/banderas-del-mundo`. Plan aprobado: `/Users/alberto/.claude/plans/sprightly-shimmying-dove.md`.

Stack: Vite 8, React 19, TypeScript 7, Tailwind 4, React Router 7 (`createBrowserRouter`), Leaflet directo, topojson-client, Vitest 5, tsx. Node 22.

## Estado actual

Última actualización: 2026-12-11. Fase 3 lista y commiteada; el último commit está en `git log`.

| Fase | Estado |
|---|---|
| 1. Setup, datos, colores, pruebas | Hecha y aprobada por el usuario |
| 2. Explorar y Ficha de país | Hecha (el usuario pidió pasar a la Fase 3, sin cambios) |
| 3. Mapa mundial interactivo | Hecha (el usuario aprobó pasar a la Fase 4) |
| 4. Juegos (5) | En curso. Hechos y probados en navegador: ¿De qué país es? y Memorama (el usuario aún debe probarlos). Juego 3, Encuentra en el mapa, EN CURSO: lógica y pruebas listas, falta la pantalla. Faltan Rompecabezas y Colorea la bandera |
| 5. Progreso/pasaporte y PWA offline | Pendiente |

Verificado hasta ahora: 101 pruebas, `tsc -b`, `npm run lint` y `npm run build` pasan. Recorrido manual en el navegador del panel (375, 768 y escritorio) sin errores de consola.

## Decisiones del usuario (no volver a preguntarlas)

- **Alcance:** 195 países (193 de la ONU + Ciudad del Vaticano y Palestina). Sin Taiwán, Kosovo ni territorios.
- **Mapa:** Leaflet directo (BSD-2), no react-leaflet (licencia Hippocratic-2.1). Capa abstracta `MapProvider`; Google Maps solo documentado (`VITE_GOOGLE_MAPS_KEY`), no implementado.
- **Fondo de mapa:** polígonos sin tiles sobre océano plano (funciona offline y no revela nombres en los juegos). Los tiles de OSM serían solo una opción en el mini-mapa.
- **Población:** se omite.
- **Confirmadas al cierre de la Fase 1:** capitales Jerusalén (Israel) y Ramala (Palestina); nombre "Palestina"; Rusia y Chipre en Europa; Turquía, Georgia, Armenia, Azerbaiyán y Kazajistán en Asia; Egipto en África; Bolivia = Sucre, Sudáfrica = Pretoria, Eswatini = Mbabane, Ucrania = Kiev, China = Pekín.
- **Seis continentes escolares:** África, América del Norte (incluye Centroamérica y Caribe), América del Sur, Asia, Europa, Oceanía.

## Reglas de trabajo del usuario

- **Commits:** pequeños y descriptivos, uno por paso. **Sin la línea `Co-Authored-By` ni ninguna atribución de Claude** (lo pidió explícitamente). Autor del repo: `lalonso.dev@gmail.com`, nombre "Lucas Alberto" (config local ya hecha).
- Al final de cada fase la app debe correr con `npm run dev` y el usuario la prueba.
- Si algo de los datos es ambiguo (territorios, reconocimiento disputado, capitales), preguntar; no decidir solo.
- Mantener `CLAUDE.md` y `CREDITS.md` al día cuando cambien convenciones o dependencias.
- Hablar en español.
- **antislop** (skills en `.claude/skills/`, instaladas por el usuario): modo "during" por preferencia global (`~/.config/antislop/settings.json`). Anunciar `antislop active: during (global preference).` una vez antes del primer cambio de UI de una sesión nueva. Reglas que más pesan: sin guiones largos (—) en textos ni comentarios, estados vacío/carga/error, objetivos táctiles, contraste AA, teclado y foco, no inventar cifras ni activos (logo), navegación solo a páginas que existen (R-24), todo control debe funcionar (R-26), verificar en navegador y reportar el recorrido (R-35). Al entregar una pantalla nueva, incluir un reporte Delivery Gate (PASS/FAIL con evidencia). `.claude/` está sin versionar a propósito.

## Mapa del código (lo importante)

```
scripts/build-data.ts         genera src/data/countries.json, public/flags/4x3/*.svg, public/geo/world.topo.json
scripts/lib/colors.ts         parseColor, extractFills, hexToName (Lab, regla de matiz para rojos oscuros)
scripts/lib/flags.ts          mide área real con @resvg/resvg-js; regla de paleta (>=4% o 1-4% si es vivo)
scripts/lib/geo.ts            recorta world-atlas 50m a los 195
scripts/data/                 capitals-es.ts, continents.ts, flag-features.ts (estrellas, lista curada)
src/types/country.ts          Country, ContinentId, ColorName
src/data/countries.ts         countries, countryByIso2
src/lib/                      continents.ts (colores por continente, INK, COLOR_SWATCH), area.ts, speech.ts,
                              text.ts, flagUrl.ts, useDocumentTitle.ts
src/state/progress.ts         store en localStorage (try/catch + memoria), useProgress()
src/map/                      types.ts (contrato MapViewProps), MapProvider.tsx (MapView, lazy Leaflet),
                              leaflet/LeafletMap.tsx, useWorldGeo.ts, geometry.ts (unwrapAntimeridian, countryBounds)
src/components/               Layout, Flag, Icons, StateMessage, buttons.ts
src/features/explore/         ExplorePage, Filters, filter.ts (+test)
src/features/country/         CountryPage, ColorPalette, MiniMap, SpeakButton
src/features/worldmap/        WorldMapPage, CountryCard, CountryPicker
src/games/                    shared/ (GameShell, azar, estrellas), which-country/, memory/ (cada uno logic.ts + test + componente)
src/features/games/           GamesPage (hub /juegos)
src/lib/sound.ts              efectos WebAudio y ajuste de sonido
src/map/world.ts              encuadres, capas del mundo, banderas por zoom (ver CLAUDE.md, "Mapa mundial")
src/features/notfound/        NotFoundPage
tests/                        build-data, colors, map-geometry, world
```

Comandos: `npm run dev`, `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run data:build` (1 segundo; regenera y los resultados se versionan).

## Diseño (resumen; el detalle está en CLAUDE.md)

Atlas infantil de calcomanías: papel crema `#fff8ec`, tinta `#17203d`, un color por continente (África `#F2A93B`, Norteamérica `#5BBE7A`, Sudamérica `#EE7C9B`, Asia `#E5604D`, Europa `#5B8DEF`, Oceanía `#3FC1C9`), clase `sticker` (borde 3px + sombra dura), tipografía Nunito Variable local, dial ENERGY 3 / RHYTHM 2 / MOTION 1. Botones de al menos 56 px (`buttonClasses()`).

## Datos técnicos no obvios

- `Resvg` por defecto escanea las fuentes del sistema en cada instancia (5 minutos); se evita con `font: { loadSystemFonts: false }`.
- Natural Earth corta países en ±180°: los anillos saltan de 179.9 a -180. `unwrapAntimeridian` suma 360 al otro lado (Rusia llega a ~190°). Al dibujar el mapa mundial puede faltar la pieza de Chukotka en el borde izquierdo; si molesta, duplicar esas piezas desplazadas -360.
- Solo Tuvalu no tiene polígono en el TopoJSON 50m (`geo.hasPolygon = false`); se dibuja como círculo. Países con área menor a 3000 km² también llevan círculo en el mini-mapa.
- El dataset marca a Ciudad del Vaticano como `unMember: true` (técnicamente es observador); el conjunto es `unMember || PS`.
- `Intl.DisplayNames` da "Territorios Palestinos", "Côte d'Ivoire" y "Myanmar (Birmania)": hay overrides en `scripts/build-data.ts`.
- La búsqueda guarda el texto en estado local y lo escribe a la URL con 250 ms de pausa (evita perder letras).
- `preview_start` puede reportar el puerto 5174 mientras Vite sirve en 5173: navegar a `http://localhost:5173`. Detener el servidor al terminar.
- Git no tenía correo; está configurado solo en el repo. `countries.json` (ODbL) es base derivada: ver CREDITS.md.

## Pendientes y deudas

1. **Logo/ícono de la app:** antislop pide confirmar antes de crearlo. Hoy el encabezado usa el nombre como texto. Preguntar al usuario (concepto, colores). Necesario para los íconos de la PWA (Fase 5).
2. Revisar visualmente la lista curada de banderas con estrellas (`flag-features.ts`); no está verificada contra los SVG.
3. Mini-mapa de Fiyi y Tuvalu muestra el país muy pequeño (sin resolver).
4. Lector de pantalla sin probar en el mapa ni en el resto de la app. El clic en "Intentar de nuevo" del mapa ya se probó (simulando un fallo de red).
5. Bundle principal 462 kB (por `countries.json` incluido). Revisar en la Fase 5 junto con la PWA.
6. 119 banderas cumplen "simple para colorear" (≤6 zonas); en la Fase 4 elegir un subconjunto más acotado de franjas.
7. `.claude/` (skills de antislop) sin versionar; preguntar si quiere commitearlo.
8. Navegación: el encabezado tiene "Banderas", "Mapa" y "Juegos". Agregar "Progreso" solo cuando exista la ruta (R-24). A 375 px caben tres enlaces; un cuarto obligará a rediseñar el encabezado.
11. Las voces de speechSynthesis cambian por dispositivo: en el Memorama se dice el nombre al voltear cada carta; probar en el iPad/tablet real.
9. Mapa: los círculos de países chicos se amontonan en Europa y el Caribe con el zoom del mundo (se separan al acercar); la lista alternativa cubre ese caso.
10. El mapa solo dibuja los 195 países: Groenlandia, Antártida y territorios aparecen como océano (decisión de alcance).

## Siguiente paso: terminar el juego 3, Encuentra en el mapa

El usuario dijo "sí, siguiente juego" y pidió guardar la memoria antes de compactar. Cuando diga "dónde quedamos", retomar aquí.

**Ya hecho (commiteado al guardar esta memoria):**
- `src/map/world.ts`: `buildWorldLayers(geo, list, styleFor?)` acepta una función de estilo para pintar los países de otro color (el juego los pinta neutros).
- `src/games/find-on-map/logic.ts` y `logic.test.ts` (11 pruebas): `eligibleTargets` (fácil = tercio más grande por área, medio = dos tercios, difícil = todos; mínimo 8), `buildTargets`, y el reductor `findReducer` con estados `asking | found | revealed | finished`, `MAX_MISSES = 2` (tras 2 países equivocados distintos se muestra la respuesta sin castigo y no suma punto; tocar dos veces el mismo equivocado cuenta una vez), `lastTap` para resaltar el país tocado.

**Falta (diseño decidido):**
1. `FindOnMapGame.tsx`: usa `useWorldGeo` (carga: `role="status"`; error: `StateMessage` con "Intentar de nuevo") y `MapView` interactivo con `features/circles` de `buildWorldLayers(geo, countries, styleFor)` (sin `markers`). Estilos: fácil con color de continente (`CONTINENTS[c.continent].color`, pista); medio y difícil neutros (`#eadfc8`, trazo tinta 0.7). Encuadre inicial: `CONTINENT_VIEWS[continent]` o `WORLD_VIEW`, con `maxBounds={WORLD_MAX_BOUNDS}`; un botón "Ver todo el mapa" que reencuadra con un arreglo nuevo. `selectedId = state.lastTap?.iso2` con `selectedStyle`: acierto o revelado verde claro `#c8f2d4`, equivocado amarillo claro `#ffe3a3`, ambos con trazo tinta 3.5.
2. Encabezado de la pregunta: "Encuentra: {nombre}" con botón de bocina; bandera del país en fácil y medio (no en difícil). Al fallar: "¡Casi! Ese es {país tocado}. Inténtalo otra vez." Al acertar: "¡Muy bien! Es {país}." (voz y `playCorrect` si el sonido está activo). Al revelar: "Mira, ¡está aquí! Es {país}." Botón "Siguiente" o "Ver mis estrellas" (con `scrollIntoView` nearest), como en `WhichCountryGame.tsx`. Progreso "Pregunta n de 8".
3. `FindOnMapPage.tsx` con `GameShell` (`gameId = 'encuentra-en-el-mapa'`, pistas de nivel: fácil "Países grandes, con colores por continente", medio "Países medianos y grandes, sin colores", difícil "Todos, también los pequeños, sin colores"), ruta `juegos/encuentra-en-el-mapa` en `src/routes.tsx`, entrada en `GAMES` de `src/features/games/GamesPage.tsx` (color de tarjeta distinto, banderas de adorno).
4. Estrellas: `starsFromRatio(firstTry / total)`, resumen "Encontraste {n} de 8 a la primera."
5. Verificar en navegador (375 y 768 px): jugar una partida con un fallo, la revelación, un continente elegido, mapa con zoom, sin errores de consola. Actualizar `CLAUDE.md` (sección Juegos) y esta memoria; commits pequeños sin trailer.

**Limitación conocida (decir al usuario en el reporte):** este juego exige tocar o hacer clic en el mapa; los polígonos de Leaflet no se recorren con teclado, y una lista de nombres anularía el reto. El teclado solo mueve y acerca el mapa.

**Después:** Rompecabezas (2x2/3x3/4x4, Pointer Events, la bandera partida en piezas) y Colorea la bandera (subconjunto de banderas de franjas simples entre las 119 "simples", verificación al final). Cada juego: `logic.ts` + prueba + componente + página con `GameShell`, entrada en `GAMES` y en `src/routes.tsx`.

## Fases siguientes (del plan aprobado)

**Fase 4, juegos** (cada uno con `logic.ts` puro y probado + componente; `GameShell` común con niveles Fácil/Medio/Difícil y filtro de continente; retroalimentación positiva, nunca negativa: "¡Casi! Inténtalo otra vez"; sonidos con WebAudio y botón de silencio; `prefers-reduced-motion`): 1) ¿De qué país es? (3 a 4 opciones, voz), 2) Memorama (6/8/12 pares, bandera↔bandera y bandera↔nombre), 3) Encuentra en el mapa, 4) Rompecabezas (2x2/3x3/4x4, Pointer Events), 5) Colorea la bandera (solo banderas simples, verificación al final). Probar cada juego antes del siguiente.

**Fase 5:** pasaporte con sellos, estrellas totales, reinicio con confirmación para adulto (problema aritmético), `vite-plugin-pwa` (precache de app, flags, JSON y topojson; manifest es-MX; íconos), prueba offline e instalación.
