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

### Stack
Vite + React 19 + TypeScript + Tailwind CSS 4 + React Router. Mapa con Leaflet directo (no react-leaflet, por licencia Hippocratic-2.1) detrás de una capa `MapProvider`. Pruebas con Vitest. Scripts con `tsx`.

### Comandos
- `npm run dev`: servidor de desarrollo.
- `npm run data:build`: regenera `src/data/countries.json`, `public/flags/` y `public/geo/world.topo.json`. Los tres se versionan; correrlo solo si cambia el script, las tablas de `scripts/data/` o las dependencias de datos.
- `npm test`: Vitest (script de datos, colores y lógica de juegos).
- `npm run typecheck` y `npm run build`.

### Datos
- Alcance: 195 países (miembros de la ONU según el dataset, que incluye Ciudad del Vaticano, más Palestina). Sin Taiwán, Kosovo ni territorios. Cualquier ambigüedad (territorios, reconocimiento disputado, capitales disputadas) se pregunta al responsable, no se decide solo.
- Fuentes: `world-countries` (ODbL), `world-atlas` 50m, `flag-icons`. Detalle y licencias en `CREDITS.md`.
- Nombres, idiomas y monedas salen de `Intl.DisplayNames('es-MX')` con overrides explícitos en `scripts/build-data.ts`. Las capitales están en `scripts/data/capitals-es.ts` (tabla manual; un test exige que cubra exactamente los 195 países).
- Colores de bandera: se extraen los fills del SVG (`scripts/lib/colors.ts`), se renderiza con resvg para medir el área real (`scripts/lib/flags.ts`) y se nombran en español por distancia en Lab. Umbral de 1% del área. Un color en `flag.colors` siempre trae el hex exacto del SVG.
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

### Estado de las fases
1. Setup, datos, colores y pruebas: hecha (pantalla temporal de revisión en `src/App.tsx`).
2. Explorar y Ficha de país: pendiente.
3. Mapa mundial: pendiente.
4. Juegos: pendiente.
5. Progreso y PWA offline: pendiente.
