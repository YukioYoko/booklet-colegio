import type { Asset } from '../hooks/useAssetPreloader'

export type Page =
  | { kind: 'cover'; title: string; subtitle: string; image: string }
  | { kind: 'text-image'; title: string; body: string; image: string; caption?: string }
  | { kind: 'video'; title: string; body: string; video: string; poster: string }
  | { kind: 'gallery'; title: string; images: string[] }
  | { kind: 'back'; title: string; lines: string[] }

// 👉 Reemplaza estas rutas por tus archivos en /public (ej. '/img/portada.webp').
export const pages: Page[] = [
  {
    kind: 'cover',
    title: 'Colegio La Paz',
    subtitle: 'Booklet Institucional 2026–2027',
    image: 'https://picsum.photos/id/1048/1200/1600',
  },
  {
    kind: 'text-image',
    title: 'Bienvenidos',
    body: 'Formamos estudiantes curiosos, responsables y felices. En estas páginas conocerás nuestra historia, instalaciones y la vida diaria en nuestro colegio.',
    image: 'https://picsum.photos/id/1060/1000/700',
    caption: 'Nuestra comunidad educativa',
  },
  {
    kind: 'video',
    title: 'Un día en el colegio',
    body: 'Acompáñanos en un recorrido por nuestras aulas, laboratorios y áreas deportivas.',
    video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    poster: 'https://picsum.photos/id/1015/1000/600',
  },
  {
    kind: 'gallery',
    title: 'Instalaciones',
    images: [
      'https://picsum.photos/id/1067/600/600',
      'https://picsum.photos/id/1076/600/600',
      'https://picsum.photos/id/1080/600/600',
      'https://picsum.photos/id/119/600/600',
    ],
  },
  {
    kind: 'back',
    title: 'Contacto',
    lines: ['Av. Principal #123, Ciudad', 'Tel. (55) 1234 5678', 'admisiones@colegiolapaz.edu.mx'],
  },
]

const pageAssets = (p: Page): Asset[] => {
  switch (p.kind) {
    case 'cover':
    case 'text-image':
      return [{ type: 'image', src: p.image }]
    case 'video':
      return [
        { type: 'image', src: p.poster },
        { type: 'video', src: p.video },
      ]
    case 'gallery':
      return p.images.map((src) => ({ type: 'image' as const, src }))
    default:
      return []
  }
}

/**
 * Estrategia: la pantalla de carga espera solo lo CRÍTICO (primeras páginas),
 * y el resto se descarga en segundo plano mientras el usuario lee.
 * Si prefieres que espere TODO, usa `allAssets` en App.tsx.
 */
export const CRITICAL_PAGES = 3
export const criticalAssets: Asset[] = pages.slice(0, CRITICAL_PAGES).flatMap(pageAssets)
export const deferredAssets: Asset[] = pages.slice(CRITICAL_PAGES).flatMap(pageAssets)
export const allAssets: Asset[] = pages.flatMap(pageAssets)
