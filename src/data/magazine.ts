/* Tipos de página que sabe dibujar la revista (ver components/magazine/MagazinePages.tsx). */

type Fact = { label: string; value: string }

/**
 * Qué parte de la foto se deja ver cuando hay que recortarla (CSS object-position).
 * Sin esto se recorta por el centro, que en una foto vertical dentro de una franja ancha
 * suele cortar las caras. Ejemplos: 'center 30%' (más arriba), 'center 70%' (más abajo).
 */
type Focus = { focus?: string }

export type MagPage =
  | { kind: 'cover'; image: string; masthead: string; issue: string; headline: string; lines: string[]; label?: string }
  | { kind: 'quote'; kicker: string; title: string; quote: string; body: string; image: string } & Focus
  | { kind: 'fullbleed'; kicker: string; title: string; body: string; image: string } & Focus
  | { kind: 'stat'; kicker: string; number?: string; title: string; body: string; items: { name: string; detail: string }[]; image?: string } & Focus
  | { kind: 'feature'; kicker: string; title: string; image: string; caption: string; body: string; facts?: Fact[]; quote?: string; imageBottom?: boolean } & Focus
  | { kind: 'back'; image: string; masthead: string; tagline: string; lines: string[] }
  | { kind: 'list'; kicker: string; title: string; items: string[]; tone?: 'light' | 'dark'; image?: string } & Focus
  | { kind: 'gallery'; kicker: string; title: string; images: { src: string; caption?: string }[] }
  | { kind: 'schedule'; kicker: string; title: string; blocks: { time?: string; title: string; items: string[] }[]; image?: string } & Focus
  | { kind: 'whatsapp'; kicker: string; title: string; body: string; steps: string[]; wa: string; message: string; lines: string[]; cta?: string; image?: string } & Focus

/** Título corto de cada página (para el control deslizante y la accesibilidad). */
export const magLabel = (p: MagPage, cover = 'Portada', back = 'Contraportada') =>
  p.kind === 'cover' ? cover : p.kind === 'back' ? back : p.title
