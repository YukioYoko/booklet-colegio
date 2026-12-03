import type { Asset } from '../hooks/useAssetPreloader'
import type { MagPage } from './magazine'

/**
 * Contenido de /semimaga en español e inglés, tomado de https://www.lapaz.edu.mx (noviembre 2026).
 *
 * Fotos: copias locales en WebP dentro de /public/img/semimaga (convertidas desde el sitio de Wix del colegio).
 * Cada archivo se llama `<id>-<ancho>x<alto>.webp`; si agregas una foto o cambias un tamaño en `wix(...)`,
 * hay que generar ese archivo. Con `?img=wix` en la URL la página vuelve a pedirlas a Wix (para comparar).
 */
export type Lang = 'es' | 'en'

const HAS_WINDOW = typeof window !== 'undefined'
const FROM_WIX = HAS_WINDOW && new URLSearchParams(window.location.search).get('img') === 'wix'
const BASE = '/img/semimaga/'

/**
 * En pantallas chicas se usan las versiones `-m` (65% del tamaño): en un celular se ven igual de nítidas
 * y pesan ~45% menos. Se decide una vez al cargar, así la precarga y lo que se pinta piden el mismo archivo.
 */
const SMALL = HAS_WINDOW && Math.min(window.innerWidth, window.screen?.width ?? Infinity) < 768

type NetInfo = { saveData?: boolean; effectiveType?: string }
/** Conexión lenta o "ahorro de datos": entonces no se adelanta ninguna descarga que no se vaya a ver ya. */
export const slowNetwork = (): boolean => {
  const c = HAS_WINDOW ? (navigator as Navigator & { connection?: NetInfo }).connection : undefined
  return !!c && (!!c.saveData || /(^|-)2g|3g/.test(c.effectiveType ?? ''))
}

export const wix = (file: string, w = 1200, h = 900) =>
  FROM_WIX
    ? `https://static.wixstatic.com/media/${file}/v1/fill/w_${w},h_${h},al_c,q_80,enc_jpg/foto.jpg`
    : `${BASE}${file.match(/_([0-9a-f]+)~/)![1].slice(0, 12)}-${w}x${h}${SMALL ? '-m' : ''}.webp`

export const LOGO = FROM_WIX
  ? 'https://static.wixstatic.com/media/43c697_5a04aed4cb564ac2b485f54335002e29~mv2.png/v1/fit/w_640,h_240,q_90/logo.png'
  : `${BASE}logo.webp`

/* Fotos reales del colegio */
export const IMG = {
  mariposaNino: '43c697_c9d80212db8646c0af208f984296000a~mv2.jpg',
  desfile: '43c697_0dbd1b4d62564620b917b96a8890526b~mv2.jpg',
  vidaPractica: '43c697_fb7f3a1bed3447cf813f16127851089c~mv2.jpg',
  aula: '43c697_2b227669dd854e76b30c0fc02f10d18b~mv2.jpeg',
  evento: '43c697_698c3b3dac5c499f802b1a7f168e9250~mv2.jpg',
  preesClase: '43c697_2ade82b2582a4ed586ae8705d8e152d3~mv2.jpg',
  letras: '43c697_c8ad65046e594cfa8662f8f4c76afe41~mv2.jpg',
  robotica1: '43c697_ce8ccbad498a4cb89ab6ee1647859b24~mv2.jpg',
  robotica2: '43c697_63d90fc3fc734696aac759ecfe9eeb17~mv2.jpg',
  robotica3: '43c697_02838fd7785f4a64a7d50d508aa0fe18~mv2.jpg',
  primTeatro: '43c697_c7f4d2858aa0442e9c6485968ebf8889~mv2.jpeg',
  primMaker: '43c697_9b02ae4e964c40c6a655d0e369c22947~mv2.jpeg',
  primExperimento: '43c697_77264e97695e48b4b62b974f5ba49651~mv2.jpeg',
  primConstruye: '43c697_66a27e6d457e4207ae28fd29201d5509~mv2.jpeg',
  primSalon: '43c697_985c895e5960491eb5b6d6e6fb011f1b~mv2.jpeg',
  primManualidades: '43c697_32b041c757fc4ed29e254a801feebeba~mv2.jpeg',
  mariposario: '43c697_f2e12c949f5c409881d4e4abaff379a4~mv2.jpg',
  mariposaMano: '43c697_a2fc4d5413604c8381895cb15d931436~mv2.jpg',
  crisalida: '43c697_9956983b46114fadacc28e0840b46374~mv2.jpg',
  larvas: '43c697_37d891fa8979443b8724c50da192c370~mv2.jpg',
  taekwondo: '11062b_3decb74903f14707af111cd78dd60870~mv2.jpg',
}

export const CONTACT = {
  whatsapp: '523318317000',
  whatsappLabel: '33 1831 7000',
  email: 'informes@lapaz.edu.mx',
  planteles: [
    { key: 'preescolar', address: 'Av. Rubén Darío 1503, Col. Providencia', phone: '33 3641 3905', tel: '+523336413905' },
    { key: 'primaria', address: 'Av. Florencia 2849, Col. Providencia', phone: '33 3641 5611', tel: '+523336415611' },
  ] as const,
  social: [
    { name: 'Instagram', url: 'https://www.instagram.com/colegiolapaz.gdl/' },
    { name: 'Facebook', url: 'https://www.facebook.com/colegiolapaz.guadalajara' },
    { name: 'YouTube', url: 'https://www.youtube.com/channel/UCflSHyrQZuIk2BQtMAUt79g' },
  ],
  privacy: 'https://www.lapaz.edu.mx/_files/ugd/43c697_9694409676784536898be1751a1a82be.pdf',
}

export const waLink = (message: string) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`

/** Segmentos de texto: `em` resalta palabras como en los carteles originales del colegio. */
export type Seg = { t: string; em?: boolean }

const VALUE_COLORS = ['#7b3fa0', '#2a9fa8', '#6cb33f', '#c2207a', '#e4672a']
const EJE_COLORS = ['#14179b', '#6a3fa0', '#1f8a4c', '#14898f']
const GALLERY_FILES = [IMG.evento, IMG.mariposario, IMG.robotica2, IMG.primTeatro, IMG.vidaPractica, IMG.desfile, IMG.primExperimento, IMG.aula]

/* ───────────── Textos de la landing ───────────── */

const es = {
  nav: { about: 'Nosotros', values: 'Valores', magazines: 'Revistas', contact: 'Contacto' },
  info: 'Informes',
  enrollOpen: '¡Inscripciones abiertas!',
  h1: { pre: 'Formamos ', highlight: 'personas', post: ', no solo estudiantes.' },
  tagline: 'Formamos personas, no solo estudiantes',
  intro: 'Colegio bicultural en Guadalajara. Preescolar y Primaria en la Colonia Providencia.',
  ctaMagazines: 'Hojear revistas',
  ctaVisit: 'Agenda una cita',
  badge: { big: '50/50', small: 'inglés · español' },
  heroAlts: ['Alumno con una mariposa monarca en la nariz', 'Alumnos de preescolar en un desfile', 'Alumnos construyendo en clase de robótica'],
  about: {
    kicker: 'Nosotros',
    title: 'Formación para siempre',
    body: 'Nuestro enfoque está centrado en el estudiante: una metodología participativa donde los niños aprenden con proyectos, investigan y ganan autonomía, acompañados de cerca por docentes que conocen a cada uno.',
    photoAlt: 'Comunidad del Colegio La Paz',
    tagSmall: 'Guadalajara · Providencia',
    tagBig: 'Preescolar y Primaria',
    facts: [
      { big: '50 / 50', label: 'Inglés y español en Primaria' },
      { big: '2', label: 'planteles en Providencia' },
      { big: '100%', label: 'de los grados de Primaria con Robótica y Aula Maker' },
      { big: 'Nursery → 6°', label: 'de Preescolar a Primaria' },
    ],
  },
  historyKicker: 'Nuestra historia',
  historyTitle: 'Un camino de años formando personas',
  /**
   * 👉 El sitio actual no publica la historia del colegio (año de fundación, fundadores, hitos).
   *    Escríbela aquí (y en `en.history`) y la sección "Nuestra historia" aparece sola en la landing.
   */
  history: [] as { year: string; text: string }[],
  missionLabel: 'Misión',
  visionLabel: 'Visión',
  mission: [
    { t: 'Ofrecer a nuestros alumnos una ' },
    { t: 'formación académica e integral', em: true },
    { t: ' con una ' },
    { t: 'visión multicultural', em: true },
    { t: ' sustentada en indicadores de ' },
    { t: 'calidad', em: true },
    { t: '.' },
  ] as Seg[],
  vision: [
    { t: 'Alumnos conscientes del entorno ' },
    { t: 'nacional e internacional', em: true },
    { t: ' que se distinguen por su ' },
    { t: 'liderazgo solidario', em: true },
    { t: ', competencias ' },
    { t: 'académicas y tecnológicas', em: true },
    { t: ' que les permiten desarrollarse con responsabilidad, ética y una ' },
    { t: 'visión transformadora', em: true },
    { t: '.' },
  ] as Seg[],
  valuesKicker: 'Our core values',
  valuesTitle: 'Nuestros valores',
  values: [
    { name: 'Responsabilidad', sub: 'Responsibility' },
    { name: 'Reflexión', sub: 'Reflection' },
    { name: 'Respeto', sub: 'Respect' },
    { name: 'Apertura', sub: 'Openness' },
    { name: 'Compromiso social', sub: 'Social Commitment' },
  ],
  ejesKicker: 'Ejes articuladores',
  ejesTitle: 'Cómo formamos',
  ejes: [
    { title: 'Académico', body: 'Metodología participativa que desarrolla pensamiento crítico, resolución de problemas, creatividad y autonomía.' },
    { title: 'Socioemocional', body: 'Empatía, autoestima, resiliencia y sana convivencia en el día a día.' },
    { title: 'Multicultural', body: 'Respeto y apertura a otras culturas para comunicarse en entornos nacionales e internacionales.' },
    { title: 'Ciudadanía digital', body: 'Uso responsable, ético y seguro de la tecnología.' },
  ],
  marquee: ['Programa Bicultural', 'Metodología Participativa', 'Robótica', 'Aula Maker', 'Psicomotricidad', 'Lecto-escritura', 'Plataforma UNOi', 'Formación en valores', 'Grupos reducidos', 'Escuela para Padres'],
  galleryKicker: 'Vida en el CLP',
  galleryTitle: 'Momentos que nos definen',
  galleryCaptions: ['Comunidad CLP', 'Mariposario · Semana Cultural', 'Robótica en Preescolar', 'Primaria en acción', 'Taller de Vida Práctica', 'Preescolar', 'Aprender haciendo', 'Nuestras aulas'],
  magKicker: 'Conoce cada sección',
  magTitle: 'Hojea nuestras revistas',
  magChoose: 'Elegir revista',
  levels: { preescolar: 'Preescolar', primaria: 'Primaria' },
  soundOn: '🔊 Sonido de páginas activado',
  soundOff: '🔈 Sonido de páginas desactivado',
  admKicker: 'Admisiones',
  admTitle: 'Ven a conocernos',
  admPhotoAlt: 'Alumnos de primaria en clase',
  admission: [
    'Escríbenos por WhatsApp, correo o redes sociales.',
    'Recibe la información del nivel que te interesa y agenda una cita para conocer el colegio.',
    'Agenda la evaluación de tu hijo o hija.',
    'Presenta la evaluación y te avisamos cuándo se entregan los resultados.',
  ],
  waCta: 'Escríbenos por WhatsApp',
  write: 'Escríbenos',
  tel: 'Tel.',
  rights: '© Colegio La Paz · Guadalajara',
  privacy: 'Aviso de privacidad',
  langLabel: 'Idioma',
  wa: {
    info: 'Hola, me gustaría recibir información del Colegio La Paz.',
    visit: 'Hola, me gustaría agendar una cita para conocer el Colegio La Paz.',
    admission: 'Hola, me interesa el proceso de admisión del Colegio La Paz.',
  },
}

export type Landing = typeof es

const en: Landing = {
  nav: { about: 'About us', values: 'Values', magazines: 'Magazines', contact: 'Contact' },
  info: 'Info',
  enrollOpen: 'Enrollment is open!',
  h1: { pre: 'We shape ', highlight: 'people', post: ', not just students.' },
  tagline: 'We shape people, not just students',
  intro: 'A bicultural school in Guadalajara. Preschool and Elementary in the Providencia neighborhood.',
  ctaMagazines: 'Browse our magazines',
  ctaVisit: 'Book a visit',
  badge: { big: '50/50', small: 'English · Spanish' },
  heroAlts: ['Student with a monarch butterfly on his nose', 'Preschool students in a parade', 'Students building in robotics class'],
  about: {
    kicker: 'About us',
    title: 'An education for life',
    body: 'Our approach is student-centered: a participatory methodology where children learn through projects, do their own research and grow in autonomy, closely guided by teachers who know each one of them.',
    photoAlt: 'Colegio La Paz community',
    tagSmall: 'Guadalajara · Providencia',
    tagBig: 'Preschool & Elementary',
    facts: [
      { big: '50 / 50', label: 'English and Spanish in Elementary' },
      { big: '2', label: 'campuses in Providencia' },
      { big: '100%', label: 'of Elementary grades with Robotics and Maker Lab' },
      { big: 'Nursery → 6th', label: 'from Preschool to Elementary' },
    ],
  },
  historyKicker: 'Our history',
  historyTitle: 'Years of shaping people',
  history: [],
  missionLabel: 'Mission',
  visionLabel: 'Vision',
  mission: [
    { t: 'To offer our students an ' },
    { t: 'academic and well-rounded education', em: true },
    { t: ' with a ' },
    { t: 'multicultural vision', em: true },
    { t: ', grounded in ' },
    { t: 'quality', em: true },
    { t: ' indicators.' },
  ],
  vision: [
    { t: 'Students aware of their ' },
    { t: 'national and international', em: true },
    { t: ' context, who stand out for their ' },
    { t: 'caring leadership', em: true },
    { t: ' and their ' },
    { t: 'academic and technological', em: true },
    { t: ' skills, which allow them to grow with responsibility, ethics and a ' },
    { t: 'transformative vision', em: true },
    { t: '.' },
  ],
  valuesKicker: 'Nuestros valores',
  valuesTitle: 'Our core values',
  values: [
    { name: 'Responsibility', sub: 'Responsabilidad' },
    { name: 'Reflection', sub: 'Reflexión' },
    { name: 'Respect', sub: 'Respeto' },
    { name: 'Openness', sub: 'Apertura' },
    { name: 'Social Commitment', sub: 'Compromiso social' },
  ],
  ejesKicker: 'Core pillars',
  ejesTitle: 'How we teach',
  ejes: [
    { title: 'Academic', body: 'A participatory methodology that builds critical thinking, problem solving, creativity and autonomy.' },
    { title: 'Social-emotional', body: 'Empathy, self-esteem, resilience and healthy relationships every day.' },
    { title: 'Multicultural', body: 'Respect for and openness to other cultures, to communicate in national and international settings.' },
    { title: 'Digital citizenship', body: 'Responsible, ethical and safe use of technology.' },
  ],
  marquee: ['Bicultural Program', 'Participatory Methodology', 'Robotics', 'Maker Lab', 'Psychomotor Skills', 'Reading & Writing', 'UNOi Platform', 'Values Education', 'Small Groups', 'Parenting School'],
  galleryKicker: 'Life at CLP',
  galleryTitle: 'Moments that define us',
  galleryCaptions: ['CLP community', 'Butterfly house · Cultural Week', 'Robotics in Preschool', 'Elementary in action', 'Practical Life workshop', 'Preschool', 'Learning by doing', 'Our classrooms'],
  magKicker: 'Get to know each level',
  magTitle: 'Browse our magazines',
  magChoose: 'Choose a magazine',
  levels: { preescolar: 'Preschool', primaria: 'Elementary' },
  soundOn: '🔊 Page sound on',
  soundOff: '🔈 Page sound off',
  admKicker: 'Admissions',
  admTitle: 'Come and meet us',
  admPhotoAlt: 'Elementary students in class',
  admission: [
    'Message us on WhatsApp, by email or on social media.',
    'Get information about the level you are interested in and book a visit to the school.',
    "Schedule your child's assessment.",
    'Take the assessment and we will let you know when results are ready.',
  ],
  waCta: 'Message us on WhatsApp',
  write: 'Write to us',
  tel: 'Phone',
  rights: '© Colegio La Paz · Guadalajara',
  privacy: 'Privacy notice',
  langLabel: 'Language',
  wa: {
    info: "Hi, I'd like to receive information about Colegio La Paz.",
    visit: "Hi, I'd like to book a visit to Colegio La Paz.",
    admission: "Hi, I'm interested in the admissions process at Colegio La Paz.",
  },
}

export const landing: Record<Lang, Landing> = { es, en }
export const valueColors = VALUE_COLORS
export const ejeColors = EJE_COLORS
export const galleryFiles = GALLERY_FILES
/** URL de una foto de la galería (una de cada tres es vertical). La usan la galería y su precarga,
 *  así que deben coincidir: si el tamaño difiere, el navegador la descarga dos veces. */
export const galleryImg = (file: string, i: number) => wix(file, 800, i % 3 === 0 ? 1000 : 800)

/* ───────────── Revistas por nivel ───────────── */

const preescolarEs: MagPage[] = [
  {
    kind: 'cover',
    image: wix(IMG.desfile, 1200, 1600),
    masthead: 'Preescolar',
    issue: 'Guadalajara · Providencia',
    label: 'Revista institucional',
    headline: 'Tu pequeño explorador',
    lines: ['Nursery · Transitory · Pre-first', 'Programa Bicultural', 'Talleres y Robótica'],
  },
  {
    kind: 'quote',
    kicker: 'Bienvenidos',
    title: 'Un lugar seguro',
    quote: 'Tu pequeño explorador comenzará su viaje en un lugar seguro.',
    body: 'Un entorno cálido, con cariño y docentes profesionales y empáticos que cuidan el desarrollo integral de cada niño. Grupos reducidos y espacios seguros.',
    image: wix(IMG.preesClase, 1000, 800),
  },
  {
    kind: 'stat',
    kicker: 'Grados',
    number: '3',
    title: 'grados para crecer',
    body: 'Cada grado tiene su propio horario. Hay guardería matutina de 7:45 a 8:15 am (con costo extra) y el alumno puede traer su comida o contratar el servicio de alimentos.',
    items: [
      { name: 'Nursery', detail: '8:30 – 1:15' },
      { name: 'Transitory', detail: '8:30 – 1:30' },
      { name: 'Pre-first', detail: '8:30 – 1:45' },
    ],
  },
  {
    kind: 'list',
    kicker: 'Propuesta educativa',
    title: 'Lo que vive tu hijo',
    items: [
      'Programa Bicultural',
      'Metodología Participativa',
      'Aprendizaje Neuromotor',
      'Formación de hábitos',
      'Iniciación en las Tecnologías de Información',
      'Seguimiento cercano y personal',
      'Proyecto de Lecto-escritura',
      'Psicomotricidad',
      'Formación multicultural',
      'Cooperativo',
    ],
  },
  {
    kind: 'feature',
    kicker: 'Taller',
    title: 'Vida Práctica',
    image: wix(IMG.vidaPractica, 1000, 800),
    caption: 'Taller de Vida Práctica',
    body: 'Los niños aprenden a organizar su tiempo y su espacio con herramientas sencillas de la vida diaria. Así desarrollan orden, concentración y autonomía.',
  },
  {
    kind: 'feature',
    kicker: 'Taller',
    title: 'El Camino de las Letras',
    image: wix(IMG.letras, 1000, 800),
    caption: 'Proyecto de Lecto-escritura',
    body: 'Un taller de lateralización y grafía de las letras que acompaña el Proyecto de Lecto-escritura y desarrolla el sentido del orden y la imaginación.',
    imageBottom: true,
  },
  {
    kind: 'fullbleed',
    kicker: 'Taller',
    title: 'Robótica desde Preescolar',
    body: 'Pensamiento lógico-matemático, creatividad, motivación y nuevas formas de comunicarse, jugando a construir.',
    image: wix(IMG.robotica1, 1000, 1400),
  },
  {
    kind: 'gallery',
    kicker: 'Momentos',
    title: 'Así se vive Preescolar',
    images: [
      { src: wix(IMG.robotica2, 700, 700), caption: 'Robótica' },
      { src: wix(IMG.desfile, 700, 700), caption: 'Festejos' },
      { src: wix(IMG.robotica3, 700, 700), caption: 'Trabajo en equipo' },
      { src: wix(IMG.preesClase, 700, 700), caption: 'En el salón' },
    ],
  },
  {
    kind: 'schedule',
    kicker: 'Después de clases',
    title: 'Deporte, arte y más',
    image: wix(IMG.taekwondo, 1000, 600),
    blocks: [
      { title: 'Deportes', items: ['Básquetbol', 'Fútbol', 'Voleibol'] },
      { title: 'Talleres artísticos', items: ['Ajedrez', 'Tae Kwon Do'] },
      { time: '2:00 – 5:30 pm', title: 'Horario extendido', items: ['Club de tareas', 'Taekwondo', 'Ballet'] },
    ],
  },
  {
    kind: 'list',
    kicker: 'Servicios',
    title: 'Te acompañamos',
    tone: 'dark',
    items: [
      'Departamento Psicopedagógico',
      'Horario extendido con apoyo para tareas',
      'Escuela para Padres: charlas para las familias',
      'Formación Humana: campamentos y experiencias sociales',
    ],
  },
  {
    kind: 'whatsapp',
    kicker: 'Admisiones',
    title: '¡Inscripciones abiertas!',
    body: 'Conoce Preescolar en persona. Escríbenos y agendamos tu cita.',
    steps: ['Escríbenos por WhatsApp', 'Recibe información y agenda tu visita', 'Agenda la evaluación', 'Recibe tus resultados'],
    wa: CONTACT.whatsapp,
    message: 'Hola, me interesa información de admisión para Preescolar en Colegio La Paz.',
    cta: 'Escríbenos por WhatsApp',
    lines: ['Av. Rubén Darío 1503, Col. Providencia', 'Tel. 33 3641 3905'],
  },
  {
    kind: 'back',
    image: wix(IMG.evento, 1200, 1600),
    masthead: 'LA PAZ',
    tagline: 'Formamos personas, no solo estudiantes.',
    lines: ['lapaz.edu.mx', 'Preescolar · Primaria'],
  },
]

const preescolarEn: MagPage[] = [
  {
    kind: 'cover',
    image: wix(IMG.desfile, 1200, 1600),
    masthead: 'Preschool',
    issue: 'Guadalajara · Providencia',
    label: 'School magazine',
    headline: 'Your little explorer',
    lines: ['Nursery · Transitory · Pre-first', 'Bicultural Program', 'Workshops & Robotics'],
  },
  {
    kind: 'quote',
    kicker: 'Welcome',
    title: 'A safe place',
    quote: 'Your little explorer will begin the journey in a safe place.',
    body: 'A warm, caring environment with professional, empathetic teachers who look after each child’s whole development. Small groups and safe spaces.',
    image: wix(IMG.preesClase, 1000, 800),
  },
  {
    kind: 'stat',
    kicker: 'Grades',
    number: '3',
    title: 'grades to grow',
    body: 'Each grade has its own schedule. Early drop-off care runs from 7:45 to 8:15 am (extra cost), and students can bring lunch or use the school meal service.',
    items: [
      { name: 'Nursery', detail: '8:30 – 1:15' },
      { name: 'Transitory', detail: '8:30 – 1:30' },
      { name: 'Pre-first', detail: '8:30 – 1:45' },
    ],
  },
  {
    kind: 'list',
    kicker: 'Our program',
    title: 'What your child experiences',
    items: [
      'Bicultural Program',
      'Participatory Methodology',
      'Neuromotor Learning',
      'Habit building',
      'Introduction to Information Technology',
      'Close, personal follow-up',
      'Reading & Writing Project',
      'Psychomotor skills',
      'Multicultural education',
      'Cooperative learning',
    ],
  },
  {
    kind: 'feature',
    kicker: 'Workshop',
    title: 'Practical Life',
    image: wix(IMG.vidaPractica, 1000, 800),
    caption: 'Practical Life workshop',
    body: 'Children learn to organize their time and space with simple, everyday tools, building order, focus and independence.',
  },
  {
    kind: 'feature',
    kicker: 'Workshop',
    title: 'The Path of Letters',
    image: wix(IMG.letras, 1000, 800),
    caption: 'Reading & Writing Project',
    body: 'A workshop on lateralization and letter formation that supports the Reading & Writing Project and develops a sense of order and imagination.',
    imageBottom: true,
  },
  {
    kind: 'fullbleed',
    kicker: 'Workshop',
    title: 'Robotics from Preschool',
    body: 'Logical-mathematical thinking, creativity, motivation and new ways to communicate, all while playing and building.',
    image: wix(IMG.robotica1, 1000, 1400),
  },
  {
    kind: 'gallery',
    kicker: 'Moments',
    title: 'Life in Preschool',
    images: [
      { src: wix(IMG.robotica2, 700, 700), caption: 'Robotics' },
      { src: wix(IMG.desfile, 700, 700), caption: 'Celebrations' },
      { src: wix(IMG.robotica3, 700, 700), caption: 'Teamwork' },
      { src: wix(IMG.preesClase, 700, 700), caption: 'In the classroom' },
    ],
  },
  {
    kind: 'schedule',
    kicker: 'After school',
    title: 'Sports, arts & more',
    image: wix(IMG.taekwondo, 1000, 600),
    blocks: [
      { title: 'Sports', items: ['Basketball', 'Soccer', 'Volleyball'] },
      { title: 'Arts workshops', items: ['Chess', 'Tae Kwon Do'] },
      { time: '2:00 – 5:30 pm', title: 'Extended day', items: ['Homework club', 'Taekwondo', 'Ballet'] },
    ],
  },
  {
    kind: 'list',
    kicker: 'Services',
    title: 'We are with you',
    tone: 'dark',
    items: [
      'Psycho-pedagogical department',
      'Extended day with homework support',
      'Parenting School: talks for families',
      'Character education: camps and social experiences',
    ],
  },
  {
    kind: 'whatsapp',
    kicker: 'Admissions',
    title: 'Enrollment is open!',
    body: 'Come and see our Preschool. Message us and we’ll book your visit.',
    steps: ['Message us on WhatsApp', 'Get information and book a visit', 'Schedule the assessment', 'Get your results'],
    wa: CONTACT.whatsapp,
    message: "Hi, I'd like admissions information for Preschool at Colegio La Paz.",
    cta: 'Message us on WhatsApp',
    lines: ['Av. Rubén Darío 1503, Col. Providencia', 'Phone 33 3641 3905'],
  },
  {
    kind: 'back',
    image: wix(IMG.evento, 1200, 1600),
    masthead: 'LA PAZ',
    tagline: 'We shape people, not just students.',
    lines: ['lapaz.edu.mx', 'Preschool · Elementary'],
  },
]

const primariaEs: MagPage[] = [
  {
    kind: 'cover',
    image: wix(IMG.mariposaNino, 1200, 1600),
    masthead: 'Primaria',
    issue: 'Guadalajara · Providencia',
    label: 'Revista institucional',
    headline: 'Protagonistas de su aprendizaje',
    lines: ['Programa Bicultural 50/50', 'Robótica y Aula Maker', 'Plataforma UNOi'],
  },
  {
    kind: 'quote',
    kicker: 'Primaria',
    title: 'Nuestra Primaria',
    quote: 'Niños emocionales, intelectuales y autónomos, en un ambiente multicultural.',
    body: 'En Primaria los alumnos son protagonistas activos de su aprendizaje: investigan, trabajan en equipo y usan la tecnología como herramienta.',
    image: wix(IMG.primSalon, 1000, 800),
  },
  {
    kind: 'stat',
    kicker: 'Programa Bicultural',
    number: '50%',
    title: 'en inglés y 50% en español',
    body: 'El currículo se imparte por mitades en inglés y en español, para que los alumnos piensen, lean y se expresen en ambos idiomas.',
    items: [
      { name: 'Horario', detail: '7:30 am – 2:30 pm' },
      { name: 'Horario extendido', detail: '2:30 – 5:30 pm' },
      { name: 'UNOi', detail: '4°, 5° y 6°' },
    ],
  },
  {
    kind: 'list',
    kicker: 'Propuesta educativa',
    title: '8 pilares',
    items: [
      'Programa Bicultural: 50% inglés, 50% español',
      'Plataforma digital UNOi para 4°, 5° y 6°',
      'Metodología Participativa en nuevos ambientes de aprendizaje',
      'Trabajo en equipo',
      'Tecnologías como herramienta para el aprendizaje',
      'Formación en valores y hábitos',
      'Robótica en todos los grados',
      'Aula Maker para todos los grados',
    ],
  },
  {
    kind: 'feature',
    kicker: 'Proyecto',
    title: 'Robótica',
    image: wix(IMG.primExperimento, 1000, 800),
    caption: 'En todos los grados de Primaria',
    body: 'Diseñar, construir y programar: la robótica forma parte de todos los grados de Primaria y entrena la lógica, la creatividad y la paciencia para resolver problemas.',
    facts: [
      { label: 'Grados', value: '1° a 6°' },
      { label: 'Enfoque', value: 'Aprender haciendo' },
    ],
  },
  {
    kind: 'feature',
    kicker: 'Proyecto',
    title: 'Aula Maker',
    image: wix(IMG.primConstruye, 1000, 800),
    caption: 'Aula Maker',
    body: 'Un espacio para crear con las manos: prototipos, manualidades y experimentos donde las ideas se vuelven objetos reales.',
    facts: [
      { label: 'Grados', value: 'Todos' },
      { label: 'Participa en', value: 'Maker Fair' },
    ],
    imageBottom: true,
  },
  {
    kind: 'feature',
    kicker: 'Tecnología',
    title: 'Plataforma UNOi',
    image: wix(IMG.primMaker, 1000, 800),
    caption: 'La tecnología como herramienta',
    body: 'En 4°, 5° y 6° los alumnos trabajan con la plataforma digital UNOi, que integra contenidos, retos y seguimiento en línea.',
    facts: [
      { label: 'Grados', value: '4°, 5° y 6°' },
      { label: 'Reto', value: 'UNOi Big Challenge' },
    ],
  },
  {
    kind: 'fullbleed',
    kicker: 'Semana Cultural',
    title: 'Mariposario',
    body: 'Durante la Semana Cultural los alumnos conocieron, tocaron y cuidaron larvas y mariposas, y vieron de cerca su metamorfosis.',
    image: wix(IMG.mariposario, 1000, 1400),
  },
  {
    kind: 'gallery',
    kicker: 'Semana Cultural',
    title: 'De larva a mariposa',
    images: [
      { src: wix(IMG.larvas, 700, 700), caption: 'Larvas' },
      { src: wix(IMG.crisalida, 700, 700), caption: 'Crisálidas' },
      { src: wix(IMG.mariposaMano, 700, 700), caption: 'Mariposa monarca' },
      { src: wix(IMG.mariposaNino, 700, 700), caption: 'Primer vuelo' },
    ],
  },
  {
    kind: 'schedule',
    kicker: 'Después de clases',
    title: 'Talleres y deportes',
    blocks: [
      { time: '2:30 – 5:30 pm', title: 'Horario extendido', items: ['Ajedrez', 'TKWD', 'Patchwork'] },
      { time: '2:30 – 3:30 pm', title: 'Taller deportivo (3° a 6°)', items: ['Básquet', 'Voleibol', '1 vez por semana'] },
    ],
    image: wix(IMG.primManualidades, 1000, 600),
  },
  {
    kind: 'list',
    kicker: 'Retos y competencias',
    title: 'Llevamos lo aprendido más lejos',
    tone: 'dark',
    items: ['UNOi Big Challenge', 'EPICO', 'LIMATEJ', 'Maker Fair'],
  },
  {
    kind: 'gallery',
    kicker: 'Momentos',
    title: 'Actividades en el CLP',
    images: [
      { src: wix(IMG.primTeatro, 700, 700), caption: 'Proyectos' },
      { src: wix(IMG.primManualidades, 700, 700), caption: 'Arte' },
      { src: wix(IMG.aula, 700, 700), caption: 'En el aula' },
      { src: wix(IMG.evento, 700, 700), caption: 'Comunidad' },
    ],
  },
  {
    kind: 'whatsapp',
    kicker: 'Admisiones',
    title: '¡Inscripciones abiertas!',
    body: 'Conoce nuestra Primaria. Escríbenos y agendamos tu cita.',
    steps: ['Escríbenos por WhatsApp', 'Recibe información y agenda tu visita', 'Agenda la evaluación', 'Recibe tus resultados'],
    wa: CONTACT.whatsapp,
    message: 'Hola, me interesa información de admisión para Primaria en Colegio La Paz.',
    cta: 'Escríbenos por WhatsApp',
    lines: ['Av. Florencia 2849, Col. Providencia', 'Tel. 33 3641 5611'],
  },
  {
    kind: 'back',
    image: wix(IMG.mariposaMano, 1200, 1600),
    masthead: 'LA PAZ',
    tagline: 'Formamos personas, no solo estudiantes.',
    lines: ['lapaz.edu.mx', 'Preescolar · Primaria'],
  },
]

const primariaEn: MagPage[] = [
  {
    kind: 'cover',
    image: wix(IMG.mariposaNino, 1200, 1600),
    masthead: 'Elementary',
    issue: 'Guadalajara · Providencia',
    label: 'School magazine',
    headline: 'Leaders of their own learning',
    lines: ['50/50 Bicultural Program', 'Robotics & Maker Lab', 'UNOi Platform'],
  },
  {
    kind: 'quote',
    kicker: 'Elementary',
    title: 'Our Elementary',
    quote: 'Emotionally aware, curious and independent children, in a multicultural setting.',
    body: 'In Elementary, students take an active role in their own learning: they research, work in teams and use technology as a tool.',
    image: wix(IMG.primSalon, 1000, 800),
  },
  {
    kind: 'stat',
    kicker: 'Bicultural Program',
    number: '50%',
    title: 'in English and 50% in Spanish',
    body: 'The curriculum is taught half in English and half in Spanish, so students think, read and express themselves in both languages.',
    items: [
      { name: 'School day', detail: '7:30 am – 2:30 pm' },
      { name: 'Extended day', detail: '2:30 – 5:30 pm' },
      { name: 'UNOi', detail: '4th, 5th & 6th' },
    ],
  },
  {
    kind: 'list',
    kicker: 'Our program',
    title: '8 pillars',
    items: [
      'Bicultural Program: 50% English, 50% Spanish',
      'UNOi digital platform for 4th, 5th & 6th grade',
      'Participatory Methodology in new learning environments',
      'Teamwork',
      'Technology as a learning tool',
      'Values and habits education',
      'Robotics in every grade',
      'Maker Lab for every grade',
    ],
  },
  {
    kind: 'feature',
    kicker: 'Project',
    title: 'Robotics',
    image: wix(IMG.primExperimento, 1000, 800),
    caption: 'In every Elementary grade',
    body: 'Design, build and code: robotics is part of every Elementary grade and trains logic, creativity and the patience to solve problems.',
    facts: [
      { label: 'Grades', value: '1st to 6th' },
      { label: 'Approach', value: 'Learning by doing' },
    ],
  },
  {
    kind: 'feature',
    kicker: 'Project',
    title: 'Maker Lab',
    image: wix(IMG.primConstruye, 1000, 800),
    caption: 'Maker Lab',
    body: 'A hands-on space to create: prototypes, crafts and experiments where ideas become real objects.',
    facts: [
      { label: 'Grades', value: 'All' },
      { label: 'Takes part in', value: 'Maker Fair' },
    ],
    imageBottom: true,
  },
  {
    kind: 'feature',
    kicker: 'Technology',
    title: 'UNOi Platform',
    image: wix(IMG.primMaker, 1000, 800),
    caption: 'Technology as a tool',
    body: 'In 4th, 5th and 6th grade, students work on the UNOi digital platform, which brings together content, challenges and online progress tracking.',
    facts: [
      { label: 'Grades', value: '4th, 5th & 6th' },
      { label: 'Challenge', value: 'UNOi Big Challenge' },
    ],
  },
  {
    kind: 'fullbleed',
    kicker: 'Cultural Week',
    title: 'Butterfly house',
    body: 'During Cultural Week, students met, touched and cared for caterpillars and butterflies, and watched their metamorphosis up close.',
    image: wix(IMG.mariposario, 1000, 1400),
  },
  {
    kind: 'gallery',
    kicker: 'Cultural Week',
    title: 'From caterpillar to butterfly',
    images: [
      { src: wix(IMG.larvas, 700, 700), caption: 'Caterpillars' },
      { src: wix(IMG.crisalida, 700, 700), caption: 'Chrysalises' },
      { src: wix(IMG.mariposaMano, 700, 700), caption: 'Monarch butterfly' },
      { src: wix(IMG.mariposaNino, 700, 700), caption: 'First flight' },
    ],
  },
  {
    kind: 'schedule',
    kicker: 'After school',
    title: 'Workshops & sports',
    blocks: [
      { time: '2:30 – 5:30 pm', title: 'Extended day', items: ['Chess', 'Taekwondo', 'Patchwork'] },
      { time: '2:30 – 3:30 pm', title: 'Sports workshop (3rd–6th)', items: ['Basketball', 'Volleyball', 'Once a week'] },
    ],
    image: wix(IMG.primManualidades, 1000, 600),
  },
  {
    kind: 'list',
    kicker: 'Challenges & competitions',
    title: 'Taking learning further',
    tone: 'dark',
    items: ['UNOi Big Challenge', 'EPICO', 'LIMATEJ', 'Maker Fair'],
  },
  {
    kind: 'gallery',
    kicker: 'Moments',
    title: 'Activities at CLP',
    images: [
      { src: wix(IMG.primTeatro, 700, 700), caption: 'Projects' },
      { src: wix(IMG.primManualidades, 700, 700), caption: 'Art' },
      { src: wix(IMG.aula, 700, 700), caption: 'In class' },
      { src: wix(IMG.evento, 700, 700), caption: 'Community' },
    ],
  },
  {
    kind: 'whatsapp',
    kicker: 'Admissions',
    title: 'Enrollment is open!',
    body: 'Come and see our Elementary. Message us and we’ll book your visit.',
    steps: ['Message us on WhatsApp', 'Get information and book a visit', 'Schedule the assessment', 'Get your results'],
    wa: CONTACT.whatsapp,
    message: "Hi, I'd like admissions information for Elementary at Colegio La Paz.",
    cta: 'Message us on WhatsApp',
    lines: ['Av. Florencia 2849, Col. Providencia', 'Phone 33 3641 5611'],
  },
  {
    kind: 'back',
    image: wix(IMG.mariposaMano, 1200, 1600),
    masthead: 'LA PAZ',
    tagline: 'We shape people, not just students.',
    lines: ['lapaz.edu.mx', 'Preschool · Elementary'],
  },
]

export const magazines: Record<Lang, { preescolar: MagPage[]; primaria: MagPage[] }> = {
  es: { preescolar: preescolarEs, primaria: primariaEs },
  en: { preescolar: preescolarEn, primaria: primariaEn },
}

/* ───────────── Precarga ───────────── */
const img = (src: string): Asset => ({ type: 'image', src })
export const semimagaCritical: Asset[] = [
  img(LOGO),
  img(wix(IMG.mariposaNino, 900, 1100)),
  img(wix(IMG.desfile, 700, 500)),
  img(wix(IMG.robotica2, 700, 500)),
]
const pageImgs = (p: MagPage): string[] => {
  if (p.kind === 'gallery') return p.images.map((i) => i.src)
  return 'image' in p && p.image ? [p.image] : []
}
/** Fotos de una revista (sin repetir). Las carga la propia revista cuando se va a mostrar. */
export const magazineImages = (pages: MagPage[]): string[] => [...new Set(pages.flatMap(pageImgs))]

// En segundo plano solo va la galería: cada revista baja sus fotos cuando el visitante se acerca
// (o elige su nivel), mostrando mientras tanto un skeleton.
export const semimagaDeferred: Asset[] = GALLERY_FILES.map((f, i) => img(galleryImg(f, i)))
