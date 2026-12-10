/* Tipos de página que sabe dibujar la revista (ver components/magazine/MagazinePages.tsx). */

type Fact = { label: string; value: string }

export type MagPage =
  | { kind: 'cover'; image: string; masthead: string; issue: string; headline: string; lines: string[]; label?: string }
  | { kind: 'quote'; kicker: string; title: string; quote: string; body: string; image: string }
  | { kind: 'fullbleed'; kicker: string; title: string; body: string; image: string }
  | { kind: 'stat'; kicker: string; number: string; title: string; body: string; items: { name: string; detail: string }[]; image?: string }
  | { kind: 'feature'; kicker: string; title: string; image: string; caption: string; body: string; facts?: Fact[]; quote?: string; imageBottom?: boolean }
  | { kind: 'back'; image: string; masthead: string; tagline: string; lines: string[] }
  | { kind: 'list'; kicker: string; title: string; items: string[]; tone?: 'light' | 'dark' }
  | { kind: 'gallery'; kicker: string; title: string; images: { src: string; caption?: string }[] }
  | { kind: 'schedule'; kicker: string; title: string; blocks: { time?: string; title: string; items: string[] }[]; image?: string }
  | { kind: 'whatsapp'; kicker: string; title: string; body: string; steps: string[]; wa: string; message: string; lines: string[]; cta?: string }

/** Título corto de cada página (para el control deslizante y la accesibilidad). */
export const magLabel = (p: MagPage, cover = 'Portada', back = 'Contraportada') =>
  p.kind === 'cover' ? cover : p.kind === 'back' ? back : p.title
