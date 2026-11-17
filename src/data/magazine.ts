import type { Asset } from '../hooks/useAssetPreloader'

export type Fact = { label: string; value: string }

export type MagPage =
  | { kind: 'cover'; image: string; masthead: string; issue: string; headline: string; lines: string[]; label?: string }
  | { kind: 'editorial'; kicker: string; title: string; paragraphs: string[]; signature: string; role: string; image: string }
  | { kind: 'contents'; title: string; entries: { page: number; label: string; section: string }[]; image: string }
  | { kind: 'quote'; kicker: string; title: string; quote: string; body: string; image: string }
  | { kind: 'fullbleed'; kicker: string; title: string; body: string; image: string }
  | { kind: 'values'; kicker: string; title: string; items: { title: string; body: string }[] }
  | { kind: 'stat'; kicker: string; number: string; title: string; body: string; items: { name: string; detail: string }[] }
  | { kind: 'feature'; kicker: string; title: string; image: string; caption: string; body: string; facts?: Fact[]; quote?: string; imageBottom?: boolean }
  | { kind: 'contact'; kicker: string; title: string; body: string; lines: string[]; email: string }
  | { kind: 'back'; image: string; masthead: string; tagline: string; lines: string[] }
  | { kind: 'list'; kicker: string; title: string; items: string[]; tone?: 'light' | 'dark' }
  | { kind: 'gallery'; kicker: string; title: string; images: { src: string; caption?: string }[] }
  | { kind: 'schedule'; kicker: string; title: string; blocks: { time?: string; title: string; items: string[] }[]; image?: string }
  | { kind: 'whatsapp'; kicker: string; title: string; body: string; steps: string[]; wa: string; message: string; lines: string[]; cta?: string }

/** Título corto de cada página (para el control deslizante y la accesibilidad). */
export const magLabel = (p: MagPage, cover = 'Portada', back = 'Contraportada') =>
  p.kind === 'cover' ? cover : p.kind === 'back' ? back : p.title

// 👉 Reemplaza las imágenes por fotos reales del colegio en /public/img (ej. '/img/plantel-norte.webp').
//    El número de páginas puede ser par o impar; el libro se arma solo.
export const magazinePages: MagPage[] = [
  /* 0 */ {
    kind: 'cover',
    image: 'https://picsum.photos/id/1048/1200/1600',
    masthead: 'LA PAZ',
    issue: 'Edición 2026–2027',
    headline: 'Aprender a ser',
    lines: ['Nuestra misión y valores', '3 planteles, una familia', 'Proyectos que transforman'],
  },
  /* 1 */ {
    kind: 'editorial',
    kicker: 'Editorial',
    title: 'Bienvenidos a casa',
    paragraphs: [
      'Durante más de cuarenta años, el Colegio La Paz ha sido un lugar donde cada niña y cada niño es conocido por su nombre. Esta revista es una invitación a conocernos: lo que creemos, dónde estamos y lo que construimos juntos todos los días.',
      'En estas páginas encontrarás nuestra misión, los valores que guían cada decisión, nuestros tres planteles y los proyectos educativos de los que nuestros alumnos se sienten más orgullosos.',
      'Pasa las páginas con calma. Ojalá al terminar sientas, como nosotros, que aquí se aprende algo más que materias: se aprende a ser.',
    ],
    signature: 'Mtra. Laura Méndez',
    role: 'Directora general',
    image: 'https://picsum.photos/id/1027/500/500',
  },
  /* 2 */ {
    kind: 'contents',
    title: 'Contenido',
    entries: [
      { page: 3, label: 'Misión', section: 'Quiénes somos' },
      { page: 4, label: 'Visión', section: 'Quiénes somos' },
      { page: 5, label: 'Nuestros valores', section: 'Lo que creemos' },
      { page: 7, label: 'Planteles', section: 'Dónde estamos' },
      { page: 11, label: 'Proyectos educativos', section: 'Lo que hacemos' },
      { page: 16, label: 'Admisiones', section: 'Únete' },
    ],
    image: 'https://picsum.photos/id/1060/900/500',
  },
  /* 3 */ {
    kind: 'quote',
    kicker: 'Misión',
    title: 'Nuestra misión',
    quote: 'Formar personas íntegras, curiosas y felices, capaces de transformar su comunidad con conocimiento y compasión.',
    body: 'Acompañamos a cada alumno en su desarrollo académico, emocional y social, con una educación bilingüe, humanista y abierta al mundo.',
    image: 'https://picsum.photos/id/1015/1000/800',
  },
  /* 4 */ {
    kind: 'fullbleed',
    kicker: 'Visión',
    title: 'Hacia dónde vamos',
    body: 'Ser la comunidad educativa de referencia en la región por la calidad humana de sus egresados y la innovación de sus proyectos.',
    image: 'https://picsum.photos/id/1036/1000/1400',
  },
  /* 5 */ {
    kind: 'fullbleed',
    kicker: 'Lo que creemos',
    title: 'Nuestros valores',
    body: 'Cuatro palabras que no se quedan en la pared: se viven en el aula, en el patio y en casa.',
    image: 'https://picsum.photos/id/1062/1000/1400',
  },
  /* 6 */ {
    kind: 'values',
    kicker: 'Valores',
    title: 'Lo que nos define',
    items: [
      { title: 'Curiosidad', body: 'Preguntamos, exploramos y aprendemos haciendo.' },
      { title: 'Responsabilidad', body: 'Cuidamos nuestro trabajo, a los demás y al planeta.' },
      { title: 'Respeto', body: 'Escuchamos y valoramos cada voz y cada historia.' },
      { title: 'Alegría', body: 'Creemos que se aprende mejor cuando se disfruta.' },
    ],
  },
  /* 7 */ {
    kind: 'stat',
    kicker: 'Planteles',
    number: '3',
    title: 'planteles, una misma familia',
    body: 'Cada plantel tiene su propia personalidad, pero todos comparten el mismo modelo educativo y los mismos valores.',
    items: [
      { name: 'Plantel Centro', detail: 'Preescolar · Primaria' },
      { name: 'Plantel Norte', detail: 'Primaria · Secundaria' },
      { name: 'Plantel Bosques', detail: 'Preescolar a Secundaria' },
    ],
  },
  /* 8 */ {
    kind: 'feature',
    kicker: 'Plantel Centro',
    title: 'Donde todo comenzó',
    image: 'https://picsum.photos/id/1067/1000/800',
    caption: 'Patio central del Plantel Centro',
    body: 'Nuestro plantel fundador, en el corazón de la ciudad. Espacios pensados para los más pequeños, con áreas de juego, biblioteca infantil y salón de música.',
    facts: [
      { label: 'Niveles', value: 'Preescolar y Primaria' },
      { label: 'Alumnos', value: '420' },
      { label: 'Fundado', value: '1984' },
    ],
  },
  /* 9 */ {
    kind: 'feature',
    kicker: 'Plantel Norte',
    title: 'Ciencia y tecnología',
    image: 'https://picsum.photos/id/180/1000/800',
    caption: 'Laboratorio de ciencias',
    body: 'Laboratorios de ciencias y robótica, aulas digitales y un auditorio para 300 personas. Aquí vive nuestra secundaria.',
    facts: [
      { label: 'Niveles', value: 'Primaria y Secundaria' },
      { label: 'Alumnos', value: '610' },
      { label: 'Laboratorios', value: '4' },
    ],
    quote: '“Aquí descubrí que me encanta programar.” — Sofía, 2º de secundaria',
    imageBottom: true,
  },
  /* 10 */ {
    kind: 'feature',
    kicker: 'Plantel Bosques',
    title: 'Aprender al aire libre',
    image: 'https://picsum.photos/id/1039/1000/800',
    caption: 'Áreas verdes del Plantel Bosques',
    body: 'Nuestro campus más nuevo, rodeado de áreas verdes, con canchas deportivas, alberca semiolímpica y huerto escolar.',
    facts: [
      { label: 'Niveles', value: 'Preescolar a Secundaria' },
      { label: 'Áreas verdes', value: '2 hectáreas' },
      { label: 'Abierto', value: '2019' },
    ],
  },
  /* 11 */ {
    kind: 'fullbleed',
    kicker: 'Lo que hacemos',
    title: 'Proyectos educativos',
    body: 'Aprender no termina en el cuaderno. Estos son los proyectos que dan vida a nuestro modelo educativo.',
    image: 'https://picsum.photos/id/1080/1000/1400',
  },
  /* 12 */ {
    kind: 'feature',
    kicker: 'Proyecto 01',
    title: 'Robótica y programación',
    image: 'https://picsum.photos/id/0/1000/800',
    caption: 'Equipo de robótica en competencia regional',
    body: 'Desde 3º de primaria, los alumnos diseñan, construyen y programan robots. Nuestro equipo ha competido en tres torneos nacionales.',
    facts: [
      { label: 'Desde', value: '3º de primaria' },
      { label: 'Equipos', value: '12' },
      { label: 'Premios', value: '7' },
    ],
  },
  /* 13 */ {
    kind: 'feature',
    kicker: 'Proyecto 02',
    title: 'Huerto escolar',
    image: 'https://picsum.photos/id/292/1000/800',
    caption: 'Cosecha de primavera',
    body: 'Cada grupo cuida su propia parcela: siembran, riegan, cosechan y aprenden ciencias, matemáticas y nutrición con las manos en la tierra.',
    facts: [
      { label: 'Parcelas', value: '24' },
      { label: 'Cosechas al año', value: '3' },
      { label: 'Participan', value: 'Todos los grados' },
    ],
    imageBottom: true,
  },
  /* 14 */ {
    kind: 'feature',
    kicker: 'Proyecto 03',
    title: 'Lectores La Paz',
    image: 'https://picsum.photos/id/24/1000/800',
    caption: 'Club de lectura en la biblioteca',
    body: 'Un programa de lectura en español e inglés con clubes por edad, autores invitados y una feria del libro anual organizada por los propios alumnos.',
    facts: [
      { label: 'Libros leídos', value: '9,800 / año' },
      { label: 'Idiomas', value: 'Español · Inglés' },
      { label: 'Feria del libro', value: 'Cada abril' },
    ],
    quote: '“Leer juntos nos hizo más amigos.” — Mateo, 5º de primaria',
  },
  /* 15 */ {
    kind: 'feature',
    kicker: 'Proyecto 04',
    title: 'Arte y música',
    image: 'https://picsum.photos/id/145/1000/800',
    caption: 'Concierto de fin de curso',
    body: 'Coro, orquesta, teatro y artes plásticas forman parte del horario de todos los grados. Cada año montamos una obra con más de 200 alumnos en escena.',
    facts: [
      { label: 'Ensambles', value: '6' },
      { label: 'Alumnos en escena', value: '200+' },
      { label: 'Exposiciones', value: '2 al año' },
    ],
    imageBottom: true,
  },
  /* 16 */ {
    kind: 'contact',
    kicker: 'Admisiones 2026–2027',
    title: 'Te esperamos',
    body: 'Agenda una visita guiada a cualquiera de nuestros planteles y conoce de cerca nuestra comunidad.',
    lines: ['Av. Principal #123, Ciudad', 'Tel. (55) 1234 5678'],
    email: 'admisiones@colegiolapaz.edu.mx',
  },
  /* 17 */ {
    kind: 'back',
    image: 'https://picsum.photos/id/1048/1200/1600',
    masthead: 'LA PAZ',
    tagline: 'Aprender a ser.',
    lines: ['colegiolapaz.edu.mx', 'Centro · Norte · Bosques'],
  },
]

const pageImages = (p: MagPage): string[] =>
  'image' in p && p.image ? [p.image] : []

const toAssets = (list: MagPage[]): Asset[] =>
  [...new Set(list.flatMap(pageImages))].map((src) => ({ type: 'image' as const, src }))

/** Lo crítico: portada y las primeras páginas. El resto se descarga mientras hojean. */
export const magazineCritical: Asset[] = toAssets(magazinePages.slice(0, 4))
export const magazineDeferred: Asset[] = toAssets(magazinePages.slice(4))
