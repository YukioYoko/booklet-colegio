/* Descarga de fotos de la revista: cada imagen se pide una sola vez y se decodifica antes de pintarla. */

function decodeImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.src = src
    // decode() asegura que la imagen está lista para pintarse sin "saltos".
    img
      .decode()
      .catch(() => undefined)
      .finally(() => resolve())
  })
}

const withTimeout = (p: Promise<void>, ms: number) => Promise.race([p, new Promise<void>((r) => setTimeout(r, ms))])

// Promesas compartidas: si dos componentes piden la misma imagen, se descarga una sola vez.
const imagePromises = new Map<string, Promise<void>>()
const imagesDone = new Set<string>()

/** Descarga (una sola vez) y decodifica una imagen. Nunca falla: tras `timeout` ms se da por lista. */
export function loadImage(src: string, timeout = 12000): Promise<void> {
  let p = imagePromises.get(src)
  if (!p) {
    p = withTimeout(decodeImage(src), timeout).then(() => {
      imagesDone.add(src)
    })
    imagePromises.set(src, p)
  }
  return p
}

/** ¿Ya terminó de cargarse esta imagen? (para saltarse el skeleton si viene de caché) */
export const isImageLoaded = (src: string) => imagesDone.has(src)
