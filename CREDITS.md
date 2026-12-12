# Créditos y licencias

Revisado en la Fase 1 (diciembre de 2026) contra los paquetes instalados en `node_modules`.

## Datos y recursos que se distribuyen con la app

| Recurso | Uso | Licencia | Notas |
|---|---|---|---|
| [world-countries](https://github.com/mledoze/countries) 5.1.0 (mledoze/countries) | Base de `src/data/countries.json`: códigos, capitales, regiones, coordenadas, áreas, vecinos, idiomas y monedas | ODbL-1.0 | Requiere atribución. `countries.json` es una base derivada: si la app se publica, debe mantener este aviso y ofrecerse bajo ODbL. El repositorio aclara que las banderas no están bajo ODbL. |
| [flag-icons](https://github.com/lipis/flag-icons) 7.8.0 | SVG de banderas copiados a `public/flags/4x3/` | MIT | Las banderas son símbolos oficiales de cada país. |
| [world-atlas](https://github.com/topojson/world-atlas) 2.0.2 | Formas de países (50m) en `public/geo/world.topo.json` | ISC | Datos de [Natural Earth](https://www.naturalearthdata.com/), de dominio público. Contiene las fronteras tal como las representa Natural Earth. |
| `Intl.DisplayNames` (ICU del navegador y de Node) | Nombres de países, idiomas y monedas en es-MX | Parte del motor JavaScript | Se resuelven al generar los datos. |
| Traducciones manuales | `scripts/data/capitals-es.ts` (capitales), `scripts/build-data.ts` (nombres e idiomas sobrescritos) | Del proyecto | Pendiente confirmar capitales de Israel y Palestina. |

## Librerías en la app

| Paquete | Licencia |
|---|---|
| react, react-dom | MIT |
| react-router-dom | MIT |
| leaflet | BSD-2-Clause |
| topojson-client | ISC |
| tailwindcss, @tailwindcss/vite | MIT |
| @fontsource-variable/nunito (tipografía Nunito, Vernon Adams y colaboradores) | OFL-1.1, se sirve desde el propio paquete |
| vite-plugin-pwa y workbox (generan el service worker; en el navegador corre el código de workbox que genera el build) | MIT |

## Herramientas de desarrollo (no se distribuyen)

vite, @vitejs/plugin-react, vitest, tsx, typescript, oxlint (MIT); `@resvg/resvg-js` (MPL-2.0, se usa en el script de datos para medir el área de cada color y en `scripts/build-icons.ts` para exportar los PNG del ícono).

`npm audit` reporta 4 avisos moderados (`glob` y `minimatch` dentro de `workbox-build`, dependencia de `vite-plugin-pwa`). Solo corren al compilar, en la máquina de desarrollo, y no llegan al código que se distribuye. El arreglo que propone npm es bajar a `vite-plugin-pwa` 1.1.0, que no se tomó.

## Decisiones de licencia

- No se usa `react-leaflet` porque su licencia (Hippocratic-2.1) no es de código abierto según la OSI. Se usa Leaflet directo.
- Si más adelante se activan los tiles de OpenStreetMap en el mini-mapa, hay que mostrar la atribución "© OpenStreetMap contributors" y respetar su política de uso de tiles.
- Los iconos de la interfaz son SVG propios del proyecto. El ícono de la PWA también es propio (`scripts/build-icons.ts`: una bandera ondeando con los colores de la app, sin marcas ajenas) y es provisional hasta que exista un logo.
