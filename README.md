# Revistas Colegio La Paz — React + TypeScript + Tailwind

Revistas de **Preescolar** y **Primaria** (español e inglés) que se hojean como una revista real, pensadas para incrustarse con un iframe en el sitio del colegio.

## Correr

```bash
npm install
npm run dev       # desarrollo
npm run build     # versión para publicar (carpeta dist/)
npm run preview   # probar la versión publicada en local
npm run fotos     # convierte a WebP las fotos nuevas de "nuevas img/"
```

## Páginas

| Ruta | Qué es |
|---|---|
| `/booklet` (o `/`) | Las revistas con el selector Preescolar / Primaria. Fondo transparente: es lo que va dentro del iframe. |
| `/lapaz` | Página de prueba: réplica del header de www.lapaz.edu.mx con `/booklet` en un iframe. Sirve para probar los parámetros. |

Parámetros de `/booklet`: `?nivel=primaria` abre Primaria y `?lang=en` la muestra en inglés (p. ej. `/booklet?nivel=primaria&lang=en`).
En `/lapaz` funcionan igual y se pasan al iframe: `/lapaz?nivel=primaria`.

## Incrustar las revistas en el sitio del colegio

```html
<iframe id="clp-revistas" title="Revistas Colegio La Paz"
  style="display:block; width:100%; height:760px; border:0" loading="lazy"></iframe>
<script>
  (function () {
    var DOMINIO = 'https://TU-DOMINIO'
    var iframe = document.getElementById('clp-revistas')

    // 1) Pasa ?nivel= y ?lang= de esta página al iframe.
    var desde = new URLSearchParams(location.search)
    var hacia = new URLSearchParams()
    ;['nivel', 'lang'].forEach(function (k) {
      if (desde.get(k)) hacia.set(k, desde.get(k))
    })
    var q = hacia.toString()
    iframe.src = DOMINIO + '/booklet' + (q ? '?' + q : '')

    // 2) Ajusta el alto del iframe al de la revista.
    window.addEventListener('message', function (e) {
      if (e.origin !== DOMINIO) return
      if (e.data && e.data.type === 'clp-booklet:height') iframe.style.height = e.data.height + 'px'
    })
  })()
</script>
```

- Cambia `TU-DOMINIO` por el dominio donde publiques este proyecto.
- Sin el `<script>` también funciona con `src="https://TU-DOMINIO/booklet"` fijo: la revista se centra en los 760 px del iframe.
- Si usas `sandbox` en el iframe, incluye `allow-scripts allow-same-origin allow-popups` (los botones de WhatsApp abren otra pestaña).

### En Wix

Wix mete el código en su propio iframe de alto fijo, así que ahí se usa `?alto=fijo` (la revista se ajusta a la caja).

1. **Agregar** → **Insertar código / Embed** → **Insertar sitio** (*Embed a site*) y pega la dirección:
   `https://TU-DOMINIO/booklet?alto=fijo` (o `...?alto=fijo&nivel=primaria` para abrir Primaria).
2. Ajusta la caja: ancho completo y ~760 px de alto en computadora; en el editor móvil, ~760 px también.

Para que la página de Wix pase `?nivel=` a la revista y siga el idioma del sitio (ES/EN), activa el **Modo desarrollador (Velo)**,
ponle a la caja el ID `revistas` y pega esto en el código de la página:

```js
import wixLocationFrontend from 'wix-location-frontend'
import wixWindowFrontend from 'wix-window-frontend'

const REVISTA = 'https://TU-DOMINIO/booklet'

$w.onReady(() => {
  const query = wixLocationFrontend.query
  const p = new URLSearchParams({ alto: 'fijo' })

  if ((query.nivel || '').toLowerCase() === 'primaria') p.set('nivel', 'primaria')

  const idioma = (query.lang || wixWindowFrontend.multilingual.currentLanguage || 'es').toLowerCase()
  if (idioma.startsWith('en')) p.set('lang', 'en')

  $w('#revistas').src = REVISTA + '?' + p.toString()
  $w('#revistas').show()
})
```

En la caja marca **"Oculto al cargar"** (*Hidden on load*) para que no se vea primero la revista por defecto y luego cambie.
Ejemplos: `lapaz.edu.mx/revistas?nivel=primaria`, `lapaz.edu.mx/revistas?nivel=primaria&lang=en`.

## Editar contenido

Todo el texto de las revistas está en `src/data/revistas.ts` (`preescolarEs`, `preescolarEn`, `primariaEs`, `primariaEn`).

**Fotos pendientes:** donde falta una foto hay un recuadro "Foto pendiente" — en el código, `pendiente('Tema')`.
Para llenarla: deja la foto original en `nuevas img/`, corre `npm run fotos` (la convierte a WebP, en tamaño
normal y `-m` para celular) y cambia `pendiente('Tema')` por `nueva('nombre-que-imprimio-el-script')`.
Cada foto aparece dos veces (español e inglés). Las instrucciones completas están en `public/img/nuevas/LEEME.md`.

**Todas las páginas llevan foto**, para que en el celular la revista se vea más vistosa. En las páginas de texto
(horarios, listas, admisiones) la foto es una franja de arriba que se estira sola: se queda con el espacio que le
sobra al texto, así que nunca se corta el contenido aunque el texto crezca.

**Tipografía:** la del sitio del colegio es Visby Round CF (comercial). Mientras no estén sus archivos se usa Quicksand;
las instrucciones para activarla están al inicio de `src/index.css`.

## Estructura

```
src/
  App.tsx                         rutas (/lapaz y /booklet)
  index.css                       colores, tipografía y estilos de la revista
  data/revistas.ts                contenido de las revistas (ES/EN) y fotos
  data/magazine.ts                tipos de página
  lib/images.ts                   descarga de fotos (una sola vez, decodificadas)
  components/booklet/             página /booklet: selector, carga progresiva y skeleton
  components/magazine/            la revista: hojas en 3D, páginas y sonido
  components/lapaz/LapazPage.tsx  página de prueba /lapaz
public/img/revistas/              fotos en WebP (normal y "-m" para celular)
public/img/nuevas/                fotos nuevas ya convertidas a WebP (las genera npm run fotos)
nuevas img/                       fotos originales del colegio, como llegan (entrada del script)
scripts/optimizar-fotos.mjs       el convertidor a WebP
```
