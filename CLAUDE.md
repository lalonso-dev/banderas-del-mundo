<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.claude/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.claude/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.claude/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.claude/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.claude/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.claude/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `antislop-pixel`: `.claude/skills/antislop-pixel/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->

## Banderas del Mundo: convenciones del proyecto

App web (PWA) educativa para que un niño aprenda las banderas del mundo. Interfaz en español de México, táctil, poco texto. Sin backend, sin login, sin analytics, sin anuncios. Único enlace externo permitido: "Ver en Google Maps".

### Retomar el trabajo
Al iniciar una sesión o tras compactar el contexto, leer `MEMORIA.md` (estado de las fases, decisiones del usuario, pendientes y siguiente paso). Cuando el usuario pida compactar, actualizar `MEMORIA.md` y hacer commit antes.

### Stack
Vite + React 19 + TypeScript + Tailwind CSS 4 + React Router. Mapa con Leaflet directo (no react-leaflet, por licencia Hippocratic-2.1) detrás de una capa `MapProvider`. Pruebas con Vitest. Scripts con `tsx`.

### Comandos
- `npm run dev`: servidor de desarrollo.
- `npm run data:build`: regenera `src/data/countries.json`, `public/flags/` y `public/geo/world.topo.json`. Los tres se versionan; correrlo solo si cambia el script, las tablas de `scripts/data/` o las dependencias de datos.
- `npm test`: Vitest (script de datos, colores y lógica de juegos).
- `npm run icons:build`: regenera `public/icon.svg` y `public/icons/*.png` (se versionan). El ícono es provisional: una bandera ondeando con los seis colores de continente, sin texto; para un logo definitivo basta cambiar `iconSvg` en `scripts/build-icons.ts` o reemplazar los archivos.
- `npm run typecheck` y `npm run build` (el build genera también el service worker).
- `npm run preview` sirve el build en el puerto 4173; el service worker solo existe ahí, no en `npm run dev`.

### Datos
- Alcance: 195 países (miembros de la ONU según el dataset, que incluye Ciudad del Vaticano, más Palestina). Sin Taiwán, Kosovo ni territorios. Cualquier ambigüedad (territorios, reconocimiento disputado, capitales disputadas) se pregunta al responsable, no se decide solo.
- Fuentes: `world-countries` (ODbL), `world-atlas` 50m, `flag-icons`. Detalle y licencias en `CREDITS.md`.
- Nombres, idiomas y monedas salen de `Intl.DisplayNames('es-MX')` con overrides explícitos en `scripts/build-data.ts`. Las capitales están en `scripts/data/capitals-es.ts` (tabla manual; un test exige que cubra exactamente los 195 países).
- Colores de bandera: se extraen los fills del SVG (`scripts/lib/colors.ts`), se renderiza con resvg para medir el área real (`scripts/lib/flags.ts`) y se nombran en español por distancia en Lab. Un color entra a `flag.colors` si cubre al menos 4% de la bandera, o entre 1% y 4% si es muy vivo (el sol de Filipinas, la estrella de Marruecos); así se descartan tonos apagados de los escudos. Cada color trae el hex exacto del SVG.
- Estrellas en bandera: lista curada en `scripts/data/flag-features.ts`.
- `geo.hasPolygon = false` significa que el país no está en el TopoJSON de 50m y el mapa lo dibuja como círculo (hoy solo Tuvalu).
- Seis continentes escolares (`ContinentId`): América se divide en norteamérica (incluye Centroamérica y el Caribe) y sudamérica. Un color por continente, consistente en chips, mapa y fichas.

### Código
- TypeScript estricto, sin `any`. Tipos de dominio en `src/types/`.
- Lógica de juegos en `logic.ts` puro y con pruebas, separada del componente React. Cada juego es independiente en `src/games/<nombre>/`.
- Progreso del niño solo en localStorage, siempre dentro de try/catch con respaldo en memoria.
- Voz con `speechSynthesis` (es-MX, con respaldo a otra variante de español). Sonidos sintetizados con WebAudio, sin archivos de audio.
- Sin guiones largos (em dash) en textos ni comentarios.

### Diseño y accesibilidad
- Móvil y tableta primero. Objetivos táctiles de al menos 56 px (el mínimo de antislop es 44 px). Tipografía redondeada y grande, alto contraste (WCAG AA).
- Nunca mensajes negativos: "¡Casi! Inténtalo otra vez".
- Todo control interactivo es `button` o `a`, con nombre accesible, foco visible y operable con teclado. Respetar `prefers-reduced-motion`.
- Imágenes con `alt`, `width` y `height`. Estados vacío, carga y error en toda vista con datos.

### Dirección visual (decisiones y razones)
Design Read: app educativa de banderas para un niño en tableta, estilo atlas infantil con calcomanías, dial ENERGY 3 / RHYTHM 2 / MOTION 1. No hay `DESIGN.md`; la dirección sale del brief del proyecto.
- Papel crema `#fff8ec` y tinta azul marino `#17203d` (contraste 15:1): se siente a atlas impreso y deja que las banderas sean lo más colorido de la pantalla.
- Un color por continente (`src/lib/continents.ts`, única fuente): es el sistema de datos que pide el brief, no decoración. El texto sobre esos colores siempre es tinta (contraste 4.6 a 8.0). Neutros: papel y tinta. Acento: tinta sólida en el botón principal.
- Calcomanía (`sticker`: borde de tinta de 3 px y sombra dura sin desenfoque): es el motivo de identidad y marca lo que se puede tocar. Sin degradados, brillos ni vidrio.
- Nunito Variable local (`@fontsource-variable/nunito`, OFL): letras redondas y abiertas para lectores nuevos, con ñ y acentos completos.
- Radios: tarjetas 24 px, botones 16 px, banderas 8 px, solo los chips son píldora.
- Iconos propios en `src/components/Icons.tsx`, cada uno con función: bocina (leer en voz alta), estrella (filtro), marca de selección, chincheta (Google Maps), flecha de volver.
- Movimiento: solo el desplazamiento al presionar o pasar el cursor, apagado con `prefers-reduced-motion`.
- Mapas sin tiles (océano plano): funcionan sin internet y no muestran nombres que arruinen los juegos.
- Logo: pendiente. Hoy el nombre del producto va como texto en el encabezado.

### Mapa
`src/map/types.ts` define el contrato `MapViewProps`; `MapProvider` elige la implementación (hoy `leaflet/LeafletMap.tsx`, cargada con `lazy`). `useWorldGeo` descarga el TopoJSON una vez. `geometry.ts` desenvuelve el antimeridiano (Natural Earth corta Rusia y Fiyi en ±180° y un mapa plano dibujaría una raya) y calcula el encuadre de un país ignorando territorios lejanos (Guayana Francesa, Aleutianas).

#### Mapa mundial (`/mapa`)
- `src/map/world.ts` (lógica pura, con pruebas en `tests/world.test.ts`): encuadres fijos por continente (`CONTINENT_VIEWS`), `buildWorldLayers` (polígonos, círculos para países de menos de 12 000 km² o sin polígono, banderas), `flagMinZoom` (cada bandera aparece al zoom en que cabe sobre su país) y `countryView`.
- `edgeCopies` (`geometry.ts`) repite del otro lado del borde plano (±180°) las piezas de Chukotka, Fiyi y de las islas del Pacífico en longitudes negativas (Samoa, Tonga, Chatham). Las copias comparten `id` con el original: el mapa las elige y resalta juntas. El límite de arrastre es `WORLD_MAX_BOUNDS`.
- El contrato `MapViewProps` sumó `markers`, `selectedId`/`selectedStyle` (resalta sin volver a encuadrar) y `maxBounds`. Cambiar `fitBounds` o `maxZoom` vuelve a encuadrar; cambiar `selectedId` no.
- El país elegido vive en la URL (`/mapa?pais=JP`) con `replace`, para que "volver" desde la ficha conserve la tarjeta. `ScrollRestoration` usa la ruta como clave para que elegir un país no mande la página arriba.
- Accesibilidad: los polígonos de Leaflet no se recorren con teclado, así que `CountryPicker` (lista con buscador) es la vía equivalente. El mapa responde a flechas y a más/menos; Escape cierra la tarjeta. Botones de zoom de 52 px en `leaflet-map.css`.
- `scripts/lib/geo.ts` une en un solo MultiPolygon las geometrías de Natural Earth con el mismo código (Australia venía en dos y la segunda pisaba a la primera).

#### Juegos (`src/games/`)
- `shared/`: `GameShell` (elegir nivel y continente, jugar, pantalla final con estrellas; suma las estrellas al progreso una sola vez por partida), `SoundToggle`, `random.ts` (`Rng` inyectable y `seededRng` para pruebas), `pool.ts`, `stars.ts` (`starsFromRatio`: terminar siempre da al menos 1 estrella) y `types.ts` (`Level`, `GameConfig`).
- Cada juego: `logic.ts` puro con `logic.test.ts` (reductor o funciones sin React), el componente de la partida y una página que arma `GameShell`. La partida recibe `config` y llama `finish({ stars, summary })` desde un manejador de evento, nunca desde un efecto.
- Un juego nuevo se agrega en `src/routes.tsx` (ruta `juegos/<nombre>`) y en `GAMES` de `src/features/games/GamesPage.tsx`; el hub solo lista juegos que existen.
- Retroalimentación: nunca negativa ("¡Casi! Inténtalo otra vez."). Una opción equivocada se atenúa y se puede seguir intentando. Los controles inactivos usan `aria-disabled`, no `disabled`, para no sacar el foco del teclado.
- Los juegos de adivinar no revelan la respuesta en el `alt`: `flagColorsAlt` describe solo los colores.
- Sonido: `src/lib/sound.ts` sintetiza con WebAudio (sin archivos). "Sonido" apaga efectos y la voz automática; los botones de escuchar siempre funcionan.
- ¿De qué país es?: 8 preguntas. Fácil: 3 opciones de otros continentes; medio: 4 al azar del grupo elegido; difícil: 4 banderas parecidas (`similarity`: colores compartidos, continente, estrellas).
- Memorama: fácil 6 parejas bandera con bandera; medio 8 y difícil 12 parejas bandera con nombre. Al voltear una carta se dice su nombre en voz alta. Estrellas por intentos (`starsRatio`).
- Encuentra en el mapa: 8 preguntas sobre el mapa mundial sin nombres. El nivel limita los países por tamaño (`eligibleTargets`: fácil tercio más grande, medio dos tercios, difícil todos con los chicos como círculos); fácil pinta por continente, medio y difícil en un solo tono, y difícil no muestra la bandera. Tras 2 países equivocados distintos se muestra la respuesta, sin castigo y sin punto de primer intento. Se juega tocando: los polígonos no se recorren con teclado y una lista de nombres anularía el reto.
- Rompecabezas: fácil 3 banderas de 2x2 con la bandera tenue como guía, medio 2 de 3x3, difícil 2 de 4x4. La bandera SVG se parte con `background-size/position` (sin recortar archivos). Arrastre con Pointer Events (`setPointerCapture`, `touch-none`, umbral de 8 px para distinguir arrastre de toque); la alternativa sin arrastre es tocar o Enter en una pieza y luego en una casilla (todas son `button`). La marca que ignora el clic posterior a un arrastre caduca sola, porque si la pieza se colocó su botón desaparece y ese clic nunca llega. `usePieceGroups` dibuja la bandera en un canvas y agrupa las piezas idénticas (Alemania 3x3 tiene tres iguales por franja): una pieza vale en cualquier casilla de su grupo. Estrellas por piezas puestas sin equivocarse (`firstTry` sobre el total).
- Colorea la bandera: solo banderas de franjas completas. `scripts/lib/stripes.ts` lee el SVG (rectángulos con ejes, con orden de pintura) y `npm run data:build` escribe `src/data/coloring-flags.json` (28 banderas; descarta franjas de menos de 15%, más de 5 y las de `scripts/data/coloring-exclude.ts`, donde el color cae entre azul y celeste o naranja y amarillo). `tests/stripes.test.ts` dibuja la bandera real con resvg y comprueba que cada franja tenga el color con el nombre que usa el juego. Fácil: 2 o 3 franjas, paleta con solo los colores de la bandera y modelo a la vista; medio: 3 o 4 franjas, 6 colores; difícil: sin modelo (hay un botón "Ver la bandera") y 8 colores. Se elige color y luego franja; "Listo" revisa y marca con línea punteada las franjas equivocadas, sin castigo. Punto por bandera: 1 a la primera y sin mirar, 0.5 si hubo corrección o se miró el modelo. Si el continente no tiene suficientes banderas de franjas (Oceanía no tiene ninguna) se completa con otras y se avisa en pantalla. Colores de la paleta del juego en `paint.ts`.

#### Progreso y PWA
- `src/features/progress/`: `logic.ts` puro con pruebas (`totalStars`, `stampsByContinent`, `discoveredCount`, `makeResetProblem` con `Rng` inyectable e `isResetAnswerCorrect`), `ProgressPage` (`/progreso`), `Passport` (un sello por país visitado, hueco punteado para los demás, agrupado por continente con su color) y `ResetPanel`.
- Un país gana su sello al abrir su ficha (`progress.markDiscovered`). Las estrellas por juego se leen de `useProgress().stars`; títulos y rutas de los juegos salen de `src/features/games/catalog.ts` (única fuente, la usan el hub y el progreso).
- Borrar el progreso pide una suma o resta de dos cifras (instrucción para adultos), sin resultado negativo. Un error no borra nada y no se castiga.
- Navegación: cuatro secciones (Banderas, Mapa, Juegos, Progreso). En teléfono son pestañas con ícono y nombre en una sola fila (`grid-cols-4`, texto de 0.8rem); desde `sm` vuelven a ser píldoras de solo texto. A 375 px cuatro píldoras con texto no caben.
- PWA con `vite-plugin-pwa` 2 (`vite.config.ts`): `registerType: 'autoUpdate'` (la versión nueva entra sola, sin avisos), manifest es-MX (`display: standalone`, `theme_color` y `background_color` crema), precache de código, estilos, fuente latina, las 195 banderas, `countries`, íconos y `geo/world.topo.json` (unos 2.8 MiB, 215 entradas), y `navigateFallback: 'index.html'` para que cualquier ruta abra sin internet. Se descartan las fuentes cirílica y vietnamita, que la app no usa.
- Al publicar una versión nueva, la página abierta se recarga sola cuando el service worker nuevo toma el control.

### Estado de las fases
1. Setup, datos, colores y pruebas: hecha.
2. Explorar y Ficha de país: hecha (filtros en la URL, voz, mini-mapa, vecinos, progreso mínimo en `src/state/progress.ts`).
3. Mapa mundial: hecha (continentes, banderas por zoom, tarjeta, lista alternativa).
4. Juegos: Hecha: los cinco juegos (¿De qué país es?, Memorama, Encuentra en el mapa, Rompecabezas y Colorea la bandera), pendiente de que el usuario los pruebe.
5. Progreso y PWA offline: hecha (pasaporte, estrellas, reinicio para adultos, manifest, service worker y prueba sin red en `npm run preview`). Pendiente: probar la instalación en la tableta real.
