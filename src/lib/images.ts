import { useEffect, useRef, useState } from 'react'

export type Asset = { type: 'image' | 'video'; src: string }

type Options = {
  /** Tiempo máximo (ms) por archivo antes de darlo por "listo" y no bloquear la carga. */
  perAssetTimeout?: number
  /** Tiempo mínimo que se muestra la pantalla de carga (evita parpadeos). */
  minDuration?: number
}

// Caché global: si un asset ya se cargó, no se vuelve a descargar.
const loaded = new Set<string>()

function preloadImage(src: string): Promise<void> {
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

function preloadVideo(src: string): Promise<void> {
  return new Promise((resolve) => {
    const video = document.createElement('video')
    video.preload = 'auto'
    video.muted = true
    video.playsInline = true
    const done = () => {
      video.removeEventListener('canplaythrough', done)
      video.removeEventListener('loadeddata', done)
      video.removeEventListener('error', done)
      resolve()
    }
    // canplaythrough = el navegador cree que puede reproducir sin pausas.
    video.addEventListener('canplaythrough', done)
    video.addEventListener('loadeddata', done)
    video.addEventListener('error', done)
    video.src = src
    video.load()
  })
}

function withTimeout(p: Promise<void>, ms: number) {
  return Promise.race([p, new Promise<void>((r) => setTimeout(r, ms))])
}

/**
 * Precarga una lista de imágenes/videos y reporta el progreso (0–100).
 * Nunca se queda colgado: si un archivo falla o tarda demasiado, se cuenta como listo.
 */
export function useAssetPreloader(assets: Asset[], opts: Options = {}) {
  const { perAssetTimeout = 12000, minDuration = 1200 } = opts
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    const start = performance.now()
    let count = 0
    const total = assets.length || 1

    const tasks = assets.map((a) => {
      if (loaded.has(a.src)) {
        count++
        return Promise.resolve()
      }
      const p = a.type === 'image' ? preloadImage(a.src) : preloadVideo(a.src)
      return withTimeout(p, perAssetTimeout).then(() => {
        loaded.add(a.src)
        count++
        setProgress(Math.round((count / total) * 100))
      })
    })

    setProgress(Math.round((count / total) * 100))

    Promise.all(tasks).then(() => {
      const elapsed = performance.now() - start
      setTimeout(() => setReady(true), Math.max(0, minDuration - elapsed))
    })
  }, [assets, perAssetTimeout, minDuration])

  return { progress, ready }
}

/** Precarga en segundo plano (sin bloquear) — útil para las páginas siguientes. */
export function preloadInBackground(assets: Asset[]) {
  const run = () =>
    assets.forEach((a) => {
      if (loaded.has(a.src)) return
      loaded.add(a.src)
      if (a.type === 'image') preloadImage(a.src)
      else preloadVideo(a.src)
    })
  if ('requestIdleCallback' in window) window.requestIdleCallback(run)
  else setTimeout(run, 300)
}

// Promesas compartidas: si dos componentes piden la misma imagen, se descarga una sola vez.
const imagePromises = new Map<string, Promise<void>>()
const imagesDone = new Set<string>()

/** Descarga (una sola vez) y decodifica una imagen. Nunca falla: tras `timeout` ms se da por lista. */
export function loadImage(src: string, timeout = 12000): Promise<void> {
  let p = imagePromises.get(src)
  if (!p) {
    p = withTimeout(preloadImage(src), timeout).then(() => {
      imagesDone.add(src)
    })
    imagePromises.set(src, p)
  }
  return p
}

/** ¿Ya terminó de cargarse esta imagen? (para saltarse el skeleton si viene de caché) */
export const isImageLoaded = (src: string) => imagesDone.has(src)
