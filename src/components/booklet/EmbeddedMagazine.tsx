import { useEffect, useMemo, useRef, useState } from 'react'
import type { MagPage } from '../../data/magazine'
import type { Lang } from '../../data/revistas'
import { magazineImages, slowNetwork } from '../../data/revistas'
import { isImageLoaded, loadImage } from '../../lib/images'
import MagBook from '../magazine/MagBook'
import type { Mode } from '../magazine/MagBook'
import BookFlip from './BookFlip'

const PAGE_RATIO = 3 / 4
/** Lo que ocupan, aprox., las barras del navegador y del sistema dentro de la pantalla. */
const SCREEN_CHROME = 140
/** Si la revista tarda menos que esto, no vale la pena enseñar el skeleton un instante. */
const MIN_SKELETON = 700
/** Fotos que deben estar listas para abrir la revista: portada + primer pliego. El resto llega mientras se hojea. */
const FIRST = 3
/** Descargas simultáneas. Pocas a la vez = las primeras páginas llegan antes (con señal mala importa mucho). */
const CONCURRENCY = 3
/** GIF transparente de 1×1: ocupa el lugar de una foto que aún no llega (el CSS le pone un brillo de carga). */
const PENDING = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

/** Copia de la página con las fotos que aún no llegan cambiadas por el placeholder. */
function withPending(p: MagPage, loaded: Set<string>): MagPage {
  if (p.kind === 'gallery') {
    if (p.images.every((im) => loaded.has(im.src))) return p
    return { ...p, images: p.images.map((im) => (loaded.has(im.src) ? im : { ...im, src: PENDING })) }
  }
  if ('image' in p && p.image && !loaded.has(p.image)) return { ...p, image: PENDING } as MagPage
  return p
}

const TEXT = {
  es: { loading: 'Preparando la revista', pages: 'páginas' },
  en: { loading: 'Preparing the magazine', pages: 'pages' },
}

/**
 * Descarga las fotos de una revista en orden de página, pocas a la vez. Empieza cuando la revista está
 * cerca de la pantalla (o a los 3.5 s para adelantar trabajo, salvo con señal mala o ahorro de datos).
 * La revista se abre en cuanto están las primeras `FIRST` fotos; las demás siguen llegando mientras se hojea.
 */
function useMagazineImages(pages: MagPage[], box: React.RefObject<HTMLDivElement | null>) {
  const srcs = useMemo(() => magazineImages(pages), [pages])
  const first = useMemo(() => srcs.slice(0, FIRST), [srcs])
  const [loaded, setLoaded] = useState(() => new Set(srcs.filter(isImageLoaded)))
  // Se evalúa una sola vez al montar: si ya venían de caché, no se enseña el skeleton.
  const [cached] = useState(() => first.every(isImageLoaded))
  const [ready, setReady] = useState(cached)
  const firstDone = first.filter((s) => loaded.has(s)).length
  const t0 = useRef(0)

  // Cola: CONCURRENCY "trabajadores" van tomando la siguiente foto en orden de página.
  useEffect(() => {
    let cancelled = false
    let started = false
    const start = () => {
      if (started) return
      started = true
      t0.current = performance.now()
      let next = 0
      const worker = async () => {
        while (!cancelled && next < srcs.length) {
          const s = srcs[next++]
          await loadImage(s)
          if (!cancelled) setLoaded((prev) => (prev.has(s) ? prev : new Set(prev).add(s)))
        }
      }
      for (let i = 0; i < CONCURRENCY; i++) void worker()
    }
    const io = new IntersectionObserver(([e]) => e.isIntersecting && start(), { rootMargin: '900px 0px' })
    if (box.current) io.observe(box.current)
    const timer = slowNetwork() ? undefined : setTimeout(start, 3500)
    return () => {
      cancelled = true // las descargas en curso terminan, pero no se piden más (p. ej. al cambiar de nivel)
      io.disconnect()
      clearTimeout(timer)
    }
  }, [srcs, box])

  // Abre la revista cuando llegan las primeras fotos (sin parpadear el skeleton si fue muy rápido).
  useEffect(() => {
    if (ready || firstDone < first.length) return
    const id = setTimeout(() => setReady(true), Math.max(0, MIN_SKELETON - (performance.now() - t0.current)))
    return () => clearTimeout(id)
  }, [ready, firstDone, first.length])

  const shown = useMemo(() => pages.map((p) => withPending(p, loaded)), [pages, loaded])
  const progress = first.length ? Math.round((firstDone / first.length) * 100) : 100
  return { ready, progress, skipped: cached, pages: shown }
}

/** Silueta de la revista cerrada (portada + barra de controles) con el libro animado al centro. */
function MagazineSkeleton({ W, H, progress, lang, count }: { W: number; H: number; progress: number; lang: Lang; count: number }) {
  const t = TEXT[lang]
  return (
    <div className="flex flex-col items-center gap-5" role="status" aria-live="polite">
      <div
        className="sm-skel flex flex-col rounded-[4px] bg-[#f4f5fb] p-[7%] shadow-xl shadow-school-900/10 ring-1 ring-school-900/10"
        style={{ width: W, height: H }}
      >
        {/* Cabecera de portada */}
        <div className="sm-bone h-[3%] w-1/3" />
        <div className="sm-bone mt-[4%] h-[9%] w-3/4 rounded-lg" />

        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          <BookFlip className="h-16 w-24 sm:h-20 sm:w-28" />
          <div>
            <p className="text-sm font-extrabold text-school-900">{t.loading}…</p>
            <p className="mt-1 text-xs tabular-nums text-slate-500">
              {count} {t.pages} · {progress}%
            </p>
          </div>
          <div className="h-1 w-2/5 overflow-hidden rounded-full bg-school-900/10">
            <div className="h-full rounded-full bg-school-gold transition-[width] duration-300 ease-out" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Titular y líneas de la portada */}
        <div className="sm-bone h-[6%] w-2/3 rounded-lg" />
        <div className="sm-bone mt-[3%] h-[2.2%] w-1/2" />
        <div className="sm-bone mt-[2%] h-[2.2%] w-2/5" />
      </div>

      {/* Controles */}
      <div className="flex w-full max-w-xl items-center gap-3 px-2" aria-hidden="true">
        <div className="sm-bone h-10 w-10 shrink-0" />
        <div className="flex flex-1 flex-col items-center gap-2.5">
          <div className="sm-bone h-2.5 w-28" />
          <div className="sm-bone h-1.5 w-full" />
        </div>
        <div className="sm-bone h-10 w-10 shrink-0" />
      </div>
    </div>
  )
}

/** Revista dimensionada para caber en la pantalla (o en el iframe) junto con su selector y sus controles. */
export default function EmbeddedMagazine({
  pages,
  sound,
  lang,
  reserve,
  heightFrom,
}: {
  pages: MagPage[]
  sound: boolean
  lang: Lang
  /** Alto (px) que ocupa lo demás en pantalla: selector, controles y márgenes. */
  reserve: number
  /** Contra qué alto se dimensiona la revista: la ventana (página normal) o la pantalla (dentro de un iframe auto-ajustable). */
  heightFrom: 'window' | 'screen'
}) {
  const box = useRef<HTMLDivElement>(null)
  const [cw, setCw] = useState(0)
  const [vh, setVh] = useState(window.innerHeight)
  const [vw, setVw] = useState(window.innerWidth)
  const [visible, setVisible] = useState(false)
  const { ready, progress, skipped, pages: shownPages } = useMagazineImages(pages, box)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setCw(e.contentRect.width))
    ro.observe(el)
    const onResize = () => {
      setVh(window.innerHeight)
      setVw(window.innerWidth)
    }
    window.addEventListener('resize', onResize)
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => {
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [])

  // Con heightFrom='screen' se mide contra la pantalla del visitante y no contra la ventana: dentro de un iframe que
  // se ajusta a su contenido, medir contra la ventana (= el iframe) haría un ciclo en el que revista e iframe se
  // encogen uno al otro hasta el mínimo.
  const availH = heightFrom === 'screen' ? Math.max(480, (window.screen?.availHeight ?? vh) - SCREEN_CHROME) : vh
  // Doble página solo en pantallas anchas (con la misma base de alto, para no oscilar dentro del iframe).
  const mode: Mode = cw >= 800 && vw / (heightFrom === 'screen' ? availH + SCREEN_CHROME : vh) >= 1.05 ? 'spread' : 'single'
  // Deja espacio para la pill y los controles (`reserve`).
  const maxH = Math.max(320, Math.min(availH - reserve, 900))
  const W = Math.max(
    200,
    Math.floor(mode === 'spread' ? Math.min((cw - 40) / 2, maxH * PAGE_RATIO) : Math.min(cw - 16, maxH * PAGE_RATIO)),
  )
  const H = Math.round(W / PAGE_RATIO)

  return (
    <div ref={box} className="w-full overflow-x-clip">
      {cw > 0 &&
        (ready ? (
          <div className={skipped ? undefined : 'sm-mag-in'}>
            <MagBook key={mode} pages={shownPages} mode={mode} W={W} H={H} sound={sound} visible={visible} lang={lang} />
          </div>
        ) : (
          <MagazineSkeleton W={W} H={H} progress={progress} lang={lang} count={pages.length} />
        ))}
    </div>
  )
}
