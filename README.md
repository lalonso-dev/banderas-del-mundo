# Banderas del Mundo

App web educativa (PWA) para que niños aprendan las banderas del mundo jugando. En español de México, pensada para tableta y teléfono, sin cuentas, sin anuncios y sin enviar datos a ningún servidor: el progreso se guarda solo en el dispositivo.

- **Banderas:** explora los 195 países, filtra por continente o color y abre la ficha de cada uno.
- **Mapa:** mapa del mundo sin nombres, con las banderas sobre cada país.
- **Juegos:** ¿De qué país es?, Memorama, Encuentra en el mapa, Rompecabezas y Colorea la bandera, con tres niveles.
- **Mi progreso:** pasaporte con un sello por país y estrellas por juego.
- **Sin internet:** se instala como app y funciona sin conexión.

## Desarrollo

Requiere Node 22.

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

`npm run preview` sirve el build en el puerto 4173; ahí corre el service worker (no existe en `npm run dev`).

Los datos de países, banderas y mapa se generan con `npm run data:build` y ya están versionados. Ver `CLAUDE.md` para las convenciones del código y `CREDITS.md` para las licencias.
