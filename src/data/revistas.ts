import type { MagPage } from './magazine'

/**
 * Contenido de las revistas de Preescolar y Primaria (español e inglés), tomado de https://www.lapaz.edu.mx
 * y de los comentarios del colegio.
 *
 * Fotos: copias locales en WebP dentro de /public/img/revistas (convertidas desde el sitio del colegio).
 * Cada archivo se llama `<id>-<ancho>x<alto>.webp`, más una versión `-m` para celular. Si agregas una foto o
 * cambias un tamaño en `wix(...)` hay que generar esos dos archivos; para fotos nuevas es más sencillo usar
 * una ruta directa (ver `pendiente`).
 */
export type Lang = 'es' | 'en'
export type Level = 'preescolar' | 'primaria'

const BASE = '/img/revistas/'

/**
 * En pantallas chicas se usan las versiones `-m` (65% del tamaño): en un celular se ven igual de nítidas
 * y pesan ~45% menos. Se decide una vez al cargar, así la precarga y lo que se pinta piden el mismo archivo.
 */
const SMALL = Math.min(window.innerWidth, window.screen?.width ?? Infinity) < 768

type NetInfo = { saveData?: boolean; effectiveType?: string }
/** Conexión lenta o "ahorro de datos": entonces no se adelanta ninguna descarga que no se vaya a ver ya. */
export const slowNetwork = (): boolean => {
  const c = (navigator as Navigator & { connection?: NetInfo }).connection
  return !!c && (!!c.saveData || /(^|-)2g|3g/.test(c.effectiveType ?? ''))
}

/** Foto del colegio (id de Wix en IMG) al tamaño indicado, servida desde /public/img/revistas. */
const wix = (file: string, w: number, h: number) =>
  `${BASE}${file.match(/_([0-9a-f]+)~/)![1].slice(0, 12)}-${w}x${h}${SMALL ? '-m' : ''}.webp`

export const LOGO = `${BASE}logo.webp`

/** Foto nueva (no viene de Wix), ya convertida: /img/revistas/<nombre>-<ancho>x<alto>.webp, más su `-m`. */
const foto = (nombre: string, w: number, h: number) => `${BASE}${nombre}-${w}x${h}${SMALL ? '-m' : ''}.webp`

/* Fotos reales del colegio (ids de Wix: con ellos se nombraron los archivos locales). */
const IMG = {
  mariposaNino: '43c697_c9d80212db8646c0af208f984296000a~mv2.jpg',
  desfile: '43c697_0dbd1b4d62564620b917b96a8890526b~mv2.jpg',
  aula: '43c697_2b227669dd854e76b30c0fc02f10d18b~mv2.jpeg',
  evento: '43c697_698c3b3dac5c499f802b1a7f168e9250~mv2.jpg',
  preesClase: '43c697_2ade82b2582a4ed586ae8705d8e152d3~mv2.jpg',
  robotica1: '43c697_ce8ccbad498a4cb89ab6ee1647859b24~mv2.jpg',
  robotica2: '43c697_63d90fc3fc734696aac759ecfe9eeb17~mv2.jpg',
  primTeatro: '43c697_c7f4d2858aa0442e9c6485968ebf8889~mv2.jpeg',
  primMaker: '43c697_9b02ae4e964c40c6a655d0e369c22947~mv2.jpeg',
  primExperimento: '43c697_77264e97695e48b4b62b974f5ba49651~mv2.jpeg',
  primConstruye: '43c697_66a27e6d457e4207ae28fd29201d5509~mv2.jpeg',
  primSalon: '43c697_985c895e5960491eb5b6d6e6fb011f1b~mv2.jpeg',
  primManualidades: '43c697_32b041c757fc4ed29e254a801feebeba~mv2.jpeg',
  mariposaMano: '43c697_a2fc4d5413604c8381895cb15d931436~mv2.jpg',
}

const WHATSAPP = '523318317000'

/* ───────────── Revistas por nivel ───────────── */

/**
 * Foto pendiente: recuadro con el tema escrito, para saber qué foto va en ese lugar.
 * Para llenarla, cambia `pendiente('Tema')` por la foto: una ruta local ('/img/revistas/mi-foto.jpg',
 * con el archivo dentro de /public/img/revistas), `foto('nombre', ancho, alto)` si ya se convirtió a WebP
 * (con su versión -m), o `wix(IMG.algo, ancho, alto)` si ya está en la lista IMG.
 */
const pendiente = (tema: string, forma: 'cuadrada' | 'ancha' | 'alta' = 'cuadrada') => {
  const t = tema.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  // Mismo dibujo con distinto encuadre: 'ancha' = franja 3:1 (páginas de horarios);
  // 'alta' = página completa con el título encima de la foto (el dibujo queda en el tercio de arriba).
  const viewBox = forma === 'ancha' ? '-100 100 600 200' : forma === 'alta' ? '0 40 400 560' : '0 0 400 400'
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">` +
    `<rect x="-1000" y="-1000" width="3000" height="3000" fill="#ebeaf5"/>` +
    `<g fill="none" stroke="#14179b" stroke-opacity=".3" stroke-width="6" stroke-linejoin="round">` +
    `<rect x="150" y="130" width="100" height="74" rx="10"/><circle cx="200" cy="167" r="18"/><path d="M178 130l8-12h28l8 12"/></g>` +
    `<text x="200" y="250" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="700" fill="#14179b" fill-opacity=".45" letter-spacing="2">FOTO PENDIENTE</text>` +
    `<text x="200" y="282" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#14179b" fill-opacity=".7">${t}</text>` +
    `</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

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
    body: 'Cada grado tiene su propio horario. La guardería matutina inicia a las 7:15 am (con costo extra) y el alumno puede traer su comida o contratar el servicio de alimentos.',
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
      'Matemáticas constructivas y Aprendizaje cooperativo',
    ],
  },
  {
    kind: 'stat',
    kicker: 'Valor agregado',
    number: '80%',
    title: 'de inmersión en inglés',
    image: foto('pre-inmersion', 1400, 650),
    body: 'En Nursery y Transitory los niños viven una inmersión total en inglés (80%). En Pre-first el programa es 50/50: mitad en inglés y mitad en español.',
    items: [
      { name: 'Nursery', detail: 'Inmersión total · 80%' },
      { name: 'Transitory', detail: 'Inmersión total · 80%' },
      { name: 'Pre-first', detail: '50/50' },
    ],
  },
  {
    kind: 'feature',
    kicker: 'Taller',
    title: 'El Camino de las Letras',
    image: foto('pre-letras', 1000, 900),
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
    title: 'Así se vive en el colegio',
    images: [
      { src: wix(IMG.robotica2, 700, 700), caption: 'Robótica' },
      { src: foto('pre-vida-practica', 700, 700), caption: 'Vida práctica' },
      { src: foto('pre-regletas', 700, 700), caption: 'Matemáticas constructivas' },
      { src: foto('pre-special-kid', 700, 700), caption: 'Special Kid Project' },
    ],
  },
  {
    kind: 'feature',
    kicker: 'Proyecto de la sección',
    title: 'Special Kid Project',
    image: foto('pre-special-kid-2', 1000, 600),
    caption: 'Special Kid Project',
    // TODO: texto pendiente — describir el proyecto.
    body: 'Texto pendiente: aquí va la descripción del Special Kid Project, un proyecto muy particular de Preescolar.',
  },
  {
    kind: 'fullbleed',
    kicker: 'Familias en el aula',
    title: 'Open Class',
    body: 'Abrimos las puertas del salón para que mamá y papá vivan una clase junto a sus hijos: ven cómo aprenden, participan en las actividades y conocen de cerca el trabajo de las maestras.',
    image: foto('pre-open-class-emociones', 1000, 1400),
  },
  {
    kind: 'gallery',
    kicker: 'En el aula',
    title: 'Aprender jugando',
    images: [
      { src: foto('pre-open-class', 700, 700), caption: 'Open Class' },
      { src: foto('pre-tangram', 700, 700), caption: 'Tangram' },
      { src: foto('pre-numero-2', 700, 700), caption: 'Grafía de números' },
      { src: foto('pre-acuario', 700, 700), caption: 'Visita al Acuario Michin' },
    ],
  },
  {
    kind: 'schedule',
    kicker: 'Después de clases',
    title: 'Deporte, huerto y más',
    image: foto('pre-deportes', 1400, 560),
    blocks: [
      { title: 'Deportes', items: ['Programa Neuromotor'] },
      { title: 'Taller de Huerto', items: ['Aprendemos a cuidar nuestro entorno'] },
      { time: '2:00 – 5:30 pm', title: 'Horario extendido', items: ['Tae Kwon Do', 'Ballet', 'Club de tareas'] },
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
      'Educación en valores y socioemocional',
    ],
  },
  {
    kind: 'gallery',
    kicker: 'Festejos',
    title: 'Celebramos juntos',
    images: [
      { src: foto('pre-halloween', 700, 700), caption: 'Halloween' },
      { src: foto('pre-thanksgiving', 700, 700), caption: 'Thanksgiving' },
      { src: foto('pre-christmas', 700, 700), caption: 'Christmas' },
      { src: foto('pre-miniolimpiadas', 700, 700), caption: 'Miniolimpiadas' },
    ],
  },
  {
    kind: 'whatsapp',
    kicker: 'Admisiones',
    title: '¡Inscripciones abiertas!',
    body: 'Conoce Preescolar en persona. Escríbenos y agendamos tu cita.',
    steps: ['Escríbenos por WhatsApp', 'Recibe información y agenda tu visita', 'Agenda la evaluación', 'Recibe tus resultados'],
    wa: WHATSAPP,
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
    body: 'Each grade has its own schedule. Early drop-off care starts at 7:15 am (extra cost), and students can bring lunch or use the school meal service.',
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
      'Constructive math & Cooperative learning',
    ],
  },
  {
    kind: 'stat',
    kicker: 'Added value',
    number: '80%',
    title: 'English immersion',
    image: foto('pre-inmersion', 1400, 650),
    body: 'In Nursery and Transitory, children experience total English immersion (80%). In Pre-first the program is 50/50: half in English and half in Spanish.',
    items: [
      { name: 'Nursery', detail: 'Total immersion · 80%' },
      { name: 'Transitory', detail: 'Total immersion · 80%' },
      { name: 'Pre-first', detail: '50/50' },
    ],
  },
  {
    kind: 'feature',
    kicker: 'Workshop',
    title: 'The Path of Letters',
    image: foto('pre-letras', 1000, 900),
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
    title: 'Life at school',
    images: [
      { src: wix(IMG.robotica2, 700, 700), caption: 'Robotics' },
      { src: foto('pre-vida-practica', 700, 700), caption: 'Practical life' },
      { src: foto('pre-regletas', 700, 700), caption: 'Constructive math' },
      { src: foto('pre-special-kid', 700, 700), caption: 'Special Kid Project' },
    ],
  },
  {
    kind: 'feature',
    kicker: 'A Preschool project',
    title: 'Special Kid Project',
    image: foto('pre-special-kid-2', 1000, 600),
    caption: 'Special Kid Project',
    // TODO: pending text — describe the project.
    body: 'Pending text: the description of the Special Kid Project, a very special Preschool project, goes here.',
  },
  {
    kind: 'fullbleed',
    kicker: 'Families in the classroom',
    title: 'Open Class',
    body: 'We open our classroom doors so parents can share a lesson with their children: they see how they learn, join in the activities and get to know our teachers’ work up close.',
    image: foto('pre-open-class-emociones', 1000, 1400),
  },
  {
    kind: 'gallery',
    kicker: 'In the classroom',
    title: 'Learning through play',
    images: [
      { src: foto('pre-open-class', 700, 700), caption: 'Open Class' },
      { src: foto('pre-tangram', 700, 700), caption: 'Tangram' },
      { src: foto('pre-numero-2', 700, 700), caption: 'Writing numbers' },
      { src: foto('pre-acuario', 700, 700), caption: 'Michin Aquarium trip' },
    ],
  },
  {
    kind: 'schedule',
    kicker: 'After school',
    title: 'Sports, garden & more',
    image: foto('pre-deportes', 1400, 560),
    blocks: [
      { title: 'Sports', items: ['Neuromotor Program'] },
      { title: 'Garden workshop', items: ['We learn to care for our environment'] },
      { time: '2:00 – 5:30 pm', title: 'Extended day', items: ['Tae Kwon Do', 'Ballet', 'Homework club'] },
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
      'Values and social-emotional education',
    ],
  },
  {
    kind: 'gallery',
    kicker: 'Celebrations',
    title: 'We celebrate together',
    images: [
      { src: foto('pre-halloween', 700, 700), caption: 'Halloween' },
      { src: foto('pre-thanksgiving', 700, 700), caption: 'Thanksgiving' },
      { src: foto('pre-christmas', 700, 700), caption: 'Christmas' },
      { src: foto('pre-miniolimpiadas', 700, 700), caption: 'Mini Olympics' },
    ],
  },
  {
    kind: 'whatsapp',
    kicker: 'Admissions',
    title: 'Enrollment is open!',
    body: 'Come and see our Preschool. Message us and we’ll book your visit.',
    steps: ['Message us on WhatsApp', 'Get information and book a visit', 'Schedule the assessment', 'Get your results'],
    wa: WHATSAPP,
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
    lines: ['Programa Bicultural 50/50', 'Robótica y Aula Maker', 'Arte, Música y Socioemocional'],
  },
  {
    kind: 'quote',
    kicker: 'Primaria',
    title: 'Nuestra Primaria',
    quote: 'Niños con inteligencia emocional, curiosos y autónomos, en un ambiente multicultural.',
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
    ],
  },
  {
    kind: 'list',
    kicker: 'Propuesta educativa',
    title: '8 pilares',
    items: [
      'Programa Bicultural: 50% inglés, 50% español',
      'Taller socioemocional como parte de la currícula interna',
      'Metodología Participativa en nuevos ambientes de aprendizaje',
      'Trabajo en equipo',
      'Tecnologías y plataformas educativas como herramienta para el aprendizaje',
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
      { label: 'Enfoque', value: 'Crear con las manos' },
    ],
    imageBottom: true,
  },
  {
    kind: 'feature',
    kicker: 'Tecnología',
    title: 'Plataformas educativas',
    image: wix(IMG.primMaker, 1000, 800),
    caption: 'La tecnología como herramienta',
    body: 'Los alumnos aprenden con plataformas educativas como Google for Education y Creativa Kids, que complementan y enriquecen el trabajo en el aula.',
    facts: [
      { label: 'Plataforma', value: 'Google for Education' },
      { label: 'Plataforma', value: 'Creativa Kids' },
    ],
  },
  {
    kind: 'fullbleed',
    kicker: 'Vida escolar',
    title: 'Eventos de la sección',
    body: 'Halloween, Thanksgiving, Storytelling, Digital Fest y Spelling Bee: celebraciones y retos que hacen del año escolar una experiencia para recordar.',
    image: foto('pri-thanksgiving-mesa', 1000, 1400),
  },
  {
    kind: 'gallery',
    kicker: 'Eventos',
    title: 'Un año lleno de momentos',
    images: [
      { src: pendiente('Halloween'), caption: 'Halloween' },
      { src: foto('pri-thanksgiving-arbol', 700, 700), caption: 'Thanksgiving' },
      { src: pendiente('Storytelling / Digital Fest'), caption: 'Storytelling · Digital Fest' },
      { src: pendiente('Spelling Bee'), caption: 'Spelling Bee' },
    ],
  },
  {
    kind: 'schedule',
    kicker: 'Formación integral',
    title: 'Talleres de la currícula',
    image: pendiente('Taller de Arte / Música', 'ancha'),
    blocks: [
      { title: 'Taller socioemocional', items: ['Parte de la currícula interna'] },
      { title: 'Taller de Arte y Música', items: ['Arte', 'Música'] },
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
    image: foto('pri-talleres-tkd', 1400, 560),
  },
  {
    kind: 'list',
    kicker: 'Concursos',
    title: 'Participamos y nos retamos',
    tone: 'dark',
    items: ['LIMATEJ', 'Recrea', 'Creativa Kids'],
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
    kind: 'fullbleed',
    kicker: 'Comunidad',
    title: 'Somos comunidad',
    body: 'Celebraciones como Thanksgiving reúnen a toda la Primaria: momentos para convivir, agradecer y crecer juntos.',
    image: foto('pri-comunidad', 1000, 1400),
  },
  {
    kind: 'whatsapp',
    kicker: 'Admisiones',
    title: '¡Inscripciones abiertas!',
    body: 'Conoce nuestra Primaria. Escríbenos y agendamos tu cita.',
    steps: ['Escríbenos por WhatsApp', 'Recibe información y agenda tu visita', 'Agenda la evaluación', 'Recibe tus resultados'],
    wa: WHATSAPP,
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
    lines: ['50/50 Bicultural Program', 'Robotics & Maker Lab', 'Art, Music & Social-emotional'],
  },
  {
    kind: 'quote',
    kicker: 'Elementary',
    title: 'Our Elementary',
    quote: 'Emotionally intelligent, curious and independent children, in a multicultural setting.',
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
    ],
  },
  {
    kind: 'list',
    kicker: 'Our program',
    title: '8 pillars',
    items: [
      'Bicultural Program: 50% English, 50% Spanish',
      'Social-emotional workshop as part of our curriculum',
      'Participatory Methodology in new learning environments',
      'Teamwork',
      'Technology and educational platforms as learning tools',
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
      { label: 'Approach', value: 'Creating by hand' },
    ],
    imageBottom: true,
  },
  {
    kind: 'feature',
    kicker: 'Technology',
    title: 'Educational platforms',
    image: wix(IMG.primMaker, 1000, 800),
    caption: 'Technology as a tool',
    body: 'Students learn with educational platforms such as Google for Education and Creativa Kids, which complement and enrich classroom work.',
    facts: [
      { label: 'Platform', value: 'Google for Education' },
      { label: 'Platform', value: 'Creativa Kids' },
    ],
  },
  {
    kind: 'fullbleed',
    kicker: 'School life',
    title: 'Elementary events',
    body: 'Halloween, Thanksgiving, Storytelling, Digital Fest and Spelling Bee: celebrations and challenges that make the school year one to remember.',
    image: foto('pri-thanksgiving-mesa', 1000, 1400),
  },
  {
    kind: 'gallery',
    kicker: 'Events',
    title: 'A year full of moments',
    images: [
      { src: pendiente('Halloween'), caption: 'Halloween' },
      { src: foto('pri-thanksgiving-arbol', 700, 700), caption: 'Thanksgiving' },
      { src: pendiente('Storytelling / Digital Fest'), caption: 'Storytelling · Digital Fest' },
      { src: pendiente('Spelling Bee'), caption: 'Spelling Bee' },
    ],
  },
  {
    kind: 'schedule',
    kicker: 'Whole-child education',
    title: 'Curriculum workshops',
    image: pendiente('Taller de Arte / Música', 'ancha'),
    blocks: [
      { title: 'Social-emotional workshop', items: ['Part of our curriculum'] },
      { title: 'Art & Music workshop', items: ['Art', 'Music'] },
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
    image: foto('pri-talleres-tkd', 1400, 560),
  },
  {
    kind: 'list',
    kicker: 'Competitions',
    title: 'We take part and challenge ourselves',
    tone: 'dark',
    items: ['LIMATEJ', 'Recrea', 'Creativa Kids'],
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
    kind: 'fullbleed',
    kicker: 'Community',
    title: 'We are a community',
    body: 'Celebrations like Thanksgiving bring the whole Elementary school together: moments to share, give thanks and grow together.',
    image: foto('pri-comunidad', 1000, 1400),
  },
  {
    kind: 'whatsapp',
    kicker: 'Admissions',
    title: 'Enrollment is open!',
    body: 'Come and see our Elementary. Message us and we’ll book your visit.',
    steps: ['Message us on WhatsApp', 'Get information and book a visit', 'Schedule the assessment', 'Get your results'],
    wa: WHATSAPP,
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

export const magazines: Record<Lang, Record<Level, MagPage[]>> = {
  es: { preescolar: preescolarEs, primaria: primariaEs },
  en: { preescolar: preescolarEn, primaria: primariaEn },
}

const pageImgs = (p: MagPage): string[] => {
  if (p.kind === 'gallery') return p.images.map((i) => i.src)
  return 'image' in p && p.image ? [p.image] : []
}
/** Fotos de una revista (sin repetir), en orden de página. Las carga la propia revista cuando se va a mostrar. */
export const magazineImages = (pages: MagPage[]): string[] => [...new Set(pages.flatMap(pageImgs))]
