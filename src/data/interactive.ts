import type { Asset } from '../hooks/useAssetPreloader'

export type ValueCard = { icon: string; title: string; back: string }
export type Level = { name: string; ages: string; body: string; highlights: string[]; image: string }
export type Chapter = { label: string; time: number }
export type GalleryItem = { src: string; title: string; body: string }
export type Question = { q: string; options: string[]; answer: number; explain: string }

export type IPage =
  | { kind: 'cover'; title: string; subtitle: string; image: string }
  | { kind: 'values'; title: string; intro: string; cards: ValueCard[] }
  | { kind: 'levels'; title: string; levels: Level[] }
  | { kind: 'video'; title: string; body: string; video: string; poster: string; chapters: Chapter[] }
  | { kind: 'gallery'; title: string; hint: string; items: GalleryItem[] }
  | { kind: 'quiz'; title: string; questions: Question[] }
  | { kind: 'contact'; title: string; lines: string[]; email: string; levels: string[] }

/** Título corto de cada página para el índice. */
export const pageLabel = (p: IPage) => (p.kind === 'cover' ? 'Portada' : p.title)

// 👉 Reemplaza estas rutas por tus archivos en /public (ej. '/img/portada.webp').
export const interactivePages: IPage[] = [
  {
    kind: 'cover',
    title: 'Colegio La Paz',
    subtitle: 'Booklet interactivo 2026–2027',
    image: 'https://picsum.photos/id/1048/1200/1600',
  },
  {
    kind: 'values',
    title: 'Nuestros valores',
    intro: 'Toca cada tarjeta para descubrir cómo vivimos estos valores todos los días.',
    cards: [
      { icon: '🔍', title: 'Curiosidad', back: 'Aprendemos haciendo preguntas: proyectos, laboratorios y salidas de campo cada mes.' },
      { icon: '🤝', title: 'Responsabilidad', back: 'Cada alumno cuida su comunidad con proyectos de servicio y liderazgo estudiantil.' },
      { icon: '😊', title: 'Felicidad', back: 'Arte, deporte y convivencia: creemos que se aprende mejor cuando se disfruta.' },
    ],
  },
  {
    kind: 'levels',
    title: 'Niveles educativos',
    levels: [
      {
        name: 'Preescolar',
        ages: '3 a 5 años',
        body: 'Aprendizaje a través del juego, la exploración y el desarrollo socioemocional.',
        highlights: ['Grupos reducidos', 'Inglés diario', 'Estimulación musical'],
        image: 'https://picsum.photos/id/1062/900/600',
      },
      {
        name: 'Primaria',
        ages: '6 a 11 años',
        body: 'Bases sólidas en lectura, matemáticas y ciencias con metodología por proyectos.',
        highlights: ['Programa bilingüe', 'Robótica', 'Club de lectura'],
        image: 'https://picsum.photos/id/180/900/600',
      },
      {
        name: 'Secundaria',
        ages: '12 a 14 años',
        body: 'Pensamiento crítico, autonomía y orientación vocacional para su siguiente etapa.',
        highlights: ['Certificaciones de inglés', 'Debate y oratoria', 'Deportes competitivos'],
        image: 'https://picsum.photos/id/20/900/600',
      },
    ],
  },
  {
    kind: 'video',
    title: 'Un día en el colegio',
    body: 'Elige un momento del día para saltar directo a esa parte del recorrido.',
    video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    poster: 'https://picsum.photos/id/1015/1000/600',
    chapters: [
      { label: '🌅 Llegada', time: 0 },
      { label: '📚 Clases', time: 2 },
      { label: '⚽ Recreo', time: 4 },
    ],
  },
  {
    kind: 'gallery',
    title: 'Instalaciones',
    hint: 'Toca una foto para verla en grande.',
    items: [
      { src: 'https://picsum.photos/id/1067/900/900', title: 'Biblioteca', body: 'Más de 8,000 títulos y zona de lectura libre.' },
      { src: 'https://picsum.photos/id/1076/900/900', title: 'Laboratorios', body: 'Ciencias y robótica equipados para trabajo práctico.' },
      { src: 'https://picsum.photos/id/1080/900/900', title: 'Cafetería', body: 'Menú balanceado supervisado por nutriólogos.' },
      { src: 'https://picsum.photos/id/119/900/900', title: 'Aula digital', body: 'Pantallas interactivas y equipo para cada alumno.' },
    ],
  },
  {
    kind: 'quiz',
    title: '¿Qué tanto nos conoces?',
    questions: [
      {
        q: '¿Cuál de estos es uno de nuestros valores?',
        options: ['Competencia', 'Curiosidad', 'Rapidez'],
        answer: 1,
        explain: 'Curiosidad, Responsabilidad y Felicidad son nuestros tres valores.',
      },
      {
        q: '¿Desde qué edad se puede entrar a Preescolar?',
        options: ['2 años', '3 años', '5 años'],
        answer: 1,
        explain: 'Preescolar recibe niñas y niños de 3 a 5 años.',
      },
      {
        q: '¿Cuántos títulos tiene la biblioteca?',
        options: ['Más de 8,000', 'Unos 500', 'Ninguno, es digital'],
        answer: 0,
        explain: 'Nuestra biblioteca tiene más de 8,000 títulos.',
      },
    ],
  },
  {
    kind: 'contact',
    title: 'Agenda tu visita',
    lines: ['Av. Principal #123, Ciudad', 'Tel. (55) 1234 5678'],
    email: 'admisiones@colegiolapaz.edu.mx',
    levels: ['Preescolar', 'Primaria', 'Secundaria'],
  },
]

const pageAssets = (p: IPage): Asset[] => {
  switch (p.kind) {
    case 'cover':
      return [{ type: 'image', src: p.image }]
    case 'levels':
      return p.levels.map((l) => ({ type: 'image' as const, src: l.image }))
    case 'video':
      return [
        { type: 'image', src: p.poster },
        { type: 'video', src: p.video },
      ]
    case 'gallery':
      return p.items.map((i) => ({ type: 'image' as const, src: i.src }))
    default:
      return []
  }
}

export const CRITICAL_PAGES = 3
export const interactiveCritical: Asset[] = interactivePages.slice(0, CRITICAL_PAGES).flatMap(pageAssets)
export const interactiveDeferred: Asset[] = interactivePages.slice(CRITICAL_PAGES).flatMap(pageAssets)
