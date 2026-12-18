/**
 * Convierte a WebP las fotos que el colegio deja en "nuevas img/" (jpg, png, jpeg o webp,
 * con el nombre que sea) y las guarda listas para la revista en public/img/nuevas/.
 *
 *   npm run fotos
 *
 * De cada foto salen dos archivos, igual que las fotos viejas de /img/revistas:
 *   <nombre>.webp     para computadora
 *   <nombre>-m.webp   para celular (65% del ancho, ~la mitad de peso)
 *
 * El <nombre> sale del archivo original, sin acentos ni espacios:
 *   "kinder propuesta educativo.jpg"  ->  kinder-propuesta-educativo.webp
 * y así se usa en src/data/revistas.ts:  nueva('kinder-propuesta-educativo')
 */
import { mkdir, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ORIGEN = 'nuevas img'
const DESTINO = 'public/img/nuevas'

/** Lado máximo en computadora. Las hojas se ven a ~760 px, así que con esto sobra incluso en pantallas retina. */
const MAX = 1400
/** Las versiones "-m" de celular van al 65%, como las fotos de /img/revistas. */
const MOVIL = 0.65
const CALIDAD = 78

const EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff'])

/** "Kinder Propuesta Educativo.JPG" -> "kinder-propuesta-educativo" */
const slug = (archivo) =>
  path
    .parse(archivo)
    .name.normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const kb = (n) => `${Math.round(n / 1024)} KB`

async function main() {
  await mkdir(DESTINO, { recursive: true })

  const archivos = (await readdir(ORIGEN)).filter((f) => EXTS.has(path.extname(f).toLowerCase()))
  if (!archivos.length) {
    console.log(`No hay fotos en "${ORIGEN}/". Copia ahí las que quieras usar y vuelve a correr "npm run fotos".`)
    return
  }

  for (const archivo of archivos) {
    const origen = path.join(ORIGEN, archivo)
    const nombre = slug(archivo)
    const original = (await stat(origen)).size

    // rotate() endereza la foto según la orientación de la cámara (EXIF). metadata() informa
    // la foto SIN enderezar, así que con las orientaciones 5-8 (giro de 90°) hay que cambiar
    // ancho por alto, o el tamaño final sale calculado al revés.
    const meta = await sharp(origen).metadata()
    const girada = meta.orientation >= 5 && meta.orientation <= 8
    const width = girada ? meta.height : meta.width
    const height = girada ? meta.width : meta.height
    const ancho = Math.min(width, MAX, Math.round((MAX * width) / Math.max(width, height)))

    const salidas = [
      [path.join(DESTINO, `${nombre}.webp`), ancho],
      [path.join(DESTINO, `${nombre}-m.webp`), Math.round(ancho * MOVIL)],
    ]
    const pesos = []
    for (const [destino, w] of salidas) {
      const { size } = await sharp(origen).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: CALIDAD }).toFile(destino)
      pesos.push(size)
    }

    console.log(
      `${archivo}\n  -> ${nombre}.webp (${ancho}px, ${kb(pesos[0])})  ·  ${nombre}-m.webp (${kb(pesos[1])})` +
        `   [antes ${kb(original)}]`,
    )
  }

  console.log(`\nListo. Úsalas en src/data/revistas.ts con nueva('<nombre>') — sin .webp y sin -m.`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
