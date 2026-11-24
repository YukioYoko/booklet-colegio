# Booklet del Colegio — React + TypeScript + Tailwind

## Correr
```bash
npm install
npm run dev
```

## Versiones
| Ruta | Qué es | Contenido en |
|---|---|---|
| `/` | Booklet clásico | `src/data/content.ts` |
| `/interactive` | Versión interactiva (páginas en computadora, scroll en celular) | `src/data/interactive.ts` |
| `/magazine` | Revista para hojear, con páginas que se voltean arrastrándolas | `src/data/magazine.ts` |
| `/semimaga` | Landing del colegio + revistas de Preescolar y Primaria (selector) con admisión por WhatsApp | `src/data/semimaga.ts` |
| `/booklet` | Solo el header de /semimaga y las revistas con el selector Preescolar / Primaria (`?nivel=primaria` abre Primaria) | `src/data/semimaga.ts` |

`/magazine?p=7` abre la revista directamente en la página 7.

## Cómo funciona la carga
- `useAssetPreloader` precarga imágenes (`img.decode()`) y videos (`canplaythrough`) y reporta el progreso 0–100%.
- La pantalla de carga espera solo las **primeras 3 páginas** (`CRITICAL_PAGES` en `src/data/content.ts`); el resto se descarga en segundo plano mientras leen.
- Si quieres que espere TODO, en `App.tsx` usa `allAssets` en lugar de `criticalAssets`.
- Cada archivo tiene un tiempo límite (12 s) para que la carga nunca se quede atorada.

## Para que carguen rápido (lo más importante)
1. **Imágenes en WebP/AVIF**, máximo ~1600 px de ancho, idealmente < 300 KB c/u (usa squoosh.app).
2. **Videos en MP4 (H.264)**, 720p, comprimidos; < 10 MB. Con ffmpeg:
   `ffmpeg -i entrada.mov -vf scale=-2:720 -c:v libx264 -crf 28 -preset veryfast -movflags +faststart -an salida.mp4`
   (`+faststart` permite empezar a reproducir antes de bajar todo el archivo; quita `-an` si necesita audio.)
3. Siempre pon un `poster` (imagen) a cada video.
4. Pon tus archivos en `/public/img` y `/public/video` y cambia las rutas en `src/data/content.ts`.
5. Publica en Vercel o Netlify (usan CDN automáticamente).
