# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Two flip-through magazines (Preescolar and Primaria, each in Spanish and English) for Colegio La Paz.
The deliverable is not a standalone site: `/booklet` is meant to be **embedded in an iframe** on the
school's Wix site, with a transparent background.

The codebase, its comments and all content are in **Spanish** — keep writing in Spanish.

## Commands

```bash
npm run dev       # vite dev server
npm run build     # tsc -b && vite build  → dist/
npm run preview   # serve the built dist/
npm run fotos     # convert new photos in "nuevas img/" to WebP (see Photo pipeline)
npx tsc -b        # typecheck only
```

There is no test suite and no linter configured. `npm run build` is the only gate — run it after
any change; it typechecks first.

## Routing and URL parameters

No router library. [src/App.tsx](src/App.tsx) checks `location.pathname`: `/lapaz` renders the test
harness, everything else renders `/booklet`. Hosting rewrites all paths to `index.html`
([vercel.json](vercel.json), [public/_redirects](public/_redirects)).

| Param | Effect |
|---|---|
| `?lang=en` | English magazine (default `es`) |
| `?nivel=primaria` | opens Primaria (default `preescolar`) |
| `?alto=fijo` | fit the magazine to the iframe box instead of the screen — needed on Wix, whose embed iframe cannot grow |

`/lapaz` replicates the school site's header with `/booklet` in an iframe, and forwards `?nivel=`
and `?lang=` exactly as the snippet in the README tells the school to do. Use it to test embedding.

## Content model

All copy lives in [src/data/revistas.ts](src/data/revistas.ts) as **four arrays**: `preescolarEs`,
`preescolarEn`, `primariaEs`, `primariaEn`. Each element is a `MagPage` — a discriminated union of
page layouts declared in [src/data/magazine.ts](src/data/magazine.ts) and rendered by a single
`switch (page.kind)` in [MagazinePages.tsx](src/components/magazine/MagazinePages.tsx).

- **Every content edit must be made twice**, in the Spanish array and the English one.
- Adding a layout = add a member to the union *and* a `case` to the switch.
- The folio number printed on a page is its **0-based index** in the array, so "página 6" in school
  feedback means `pages[6]`.
- If you add a new image-bearing field to any page kind, update `pageImgs()` at the bottom of
  `revistas.ts` — the preloader walks that function and a missed field means the photo never loads.

## Page geometry — read before changing any size

Pages are **3:4**. `.mag-face` is a container-query container and `.mag-content` sets
`font-size: 3.35cqw` ([src/index.css](src/index.css)), so every measurement in `MagazinePages.tsx`
is in `em` and the whole page scales with its width — it looks identical on a phone and a desktop.

That makes the page a fixed box in `em`:

```
page width   = 1 / 0.0335  ≈ 29.85em
page height  = 29.85 × 4/3 ≈ 39.80em
text column  = 29.85 − 2×2em padding ≈ 25.85em
```

**`.mag-face` has `overflow: hidden`, so content that exceeds 39.8em is silently clipped** — no
error, no scrollbar, and there is no visual test in this repo. Before enlarging a photo or a font,
add up the page's `em` heights and check it still fits. The densest pages are the `stat` pages with
schedules, the `whatsapp` admissions page, and the `list` page with 8 long items.

A pure `em` sum underestimates the real height by roughly 7% (line-height rounding and font metrics),
measured against screenshots — so budget for that before declaring a page fits.

### Two photo sizes, on purpose

`MagazinePages.tsx` defines exactly two constants:

- `BANDA` (40%) — the top strip on text-led pages: `stat`, `list`, `schedule`, `whatsapp`.
- `FOTO` (56%) — photo-led pages: `quote` and `feature`.

They are uniform because facing pages in a spread look wrong when their photos differ in height.
Change the constant, not an individual page. Two things move with `BANDA`: `pendiente()`'s `'ancha'`
viewBox is sized to its aspect ratio, and the dense pages (the `stat` schedules, `whatsapp`, the
8-item `list`) are tuned to just fit underneath it — raising it again means re-tightening those.

Pages with a single image accept an optional `focus` (a CSS `object-position`, e.g. `'center 38%'`).
Needed often: phone photos are portrait and the default centre crop cuts off heads in a wide strip.

## Photo pipeline

Three helpers in `revistas.ts` produce image paths, all of them honouring `SMALL` — a flag evaluated
**once at module load** that picks the `-m` (65%-size) variant on narrow screens. It must stay a
single evaluation so the preloader and the `<img>` request the same file.

| Helper | For | Example |
|---|---|---|
| `wix(IMG.x, w, h)` | photos lifted from the school's Wix site; file named after the Wix id | `/img/revistas/c9d80212db86-1200x1600.webp` |
| `foto('nombre', w, h)` | older hand-converted photos in `public/img/revistas/` | `/img/revistas/pre-letras-1000x900.webp` |
| `nueva('nombre')` | the current workflow (below) | `/img/nuevas/kinder-robotica.webp` |
| `pendiente('Tema', forma)` | inline SVG "FOTO PENDIENTE" box marking a photo the school still owes | — |

Current workflow for new photos: the school drops originals (any format, any filename) into
`nuevas img/`, then `npm run fotos` ([scripts/optimizar-fotos.mjs](scripts/optimizar-fotos.mjs))
slugifies the name and writes `<slug>.webp` plus `<slug>-m.webp` into `public/img/nuevas/`. Replace
the matching `pendiente(...)` with `nueva('<slug>')` in both languages.
[public/img/nuevas/LEEME.md](public/img/nuevas/LEEME.md) is the school-facing version of this.

`/img/*` is cached for 30 days, so **changing a photo requires a new filename**, not an overwrite.

## Loading behaviour

[EmbeddedMagazine.tsx](src/components/booklet/EmbeddedMagazine.tsx) downloads a magazine's photos in
page order, 3 at a time, starting when the magazine nears the viewport (or after 3.5s, unless the
connection is slow or Save-Data is on). The magazine opens once the first 3 photos are decoded; the
rest arrive while the reader flips. Photos that haven't arrived render as a 1×1 transparent GIF that
`index.css` gives a shimmer to. [src/lib/images.ts](src/lib/images.ts) dedupes downloads so switching
levels back and forth never re-fetches.

## Embedding mechanics

[BookletPage.tsx](src/components/booklet/BookletPage.tsx) posts `{ type: 'clp-booklet:height', height }`
to the parent window on every resize so the host iframe can follow the content.

Because of that, sizing measures against `window.screen.availHeight` (`heightFrom: 'screen'`), not
the window: inside a self-sizing iframe the window *is* the iframe, and measuring it creates a
feedback loop where magazine and iframe shrink each other to the minimum. `?alto=fijo` opts out for
hosts with a fixed-height box.

## Flip engine

[MagBook.tsx](src/components/magazine/MagBook.tsx) animates leaves in 3D. Angles are written straight
to the DOM (not React state) to keep dragging at 60fps; React only re-renders on page change.
`spread` mode (desktop) puts two pages per leaf, `single` (mobile) one. The page-turn sound in
[flipSound.ts](src/components/magazine/flipSound.ts) is synthesized with the Web Audio API — there
are no audio files.

## Typography

The school's font, Visby Round CF, is commercial and not in the repo; Quicksand stands in. The
`@font-face` block to enable it is commented at the top of [src/index.css](src/index.css).
