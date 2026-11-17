import { useEffect, useMemo, useRef, useState } from 'react'
import type { MagPage } from '../../data/magazine'
import { magazineImages } from '../../data/semimaga'
import { isImageLoaded, loadImage } from '../../hooks/useAssetPreloader'
import BookFlip from '../BookFlip'
import MagBook from '../magazine/MagBook'
import type { Mode } from '../magazine/MagBook'

const PAGE_RATIO = 3 / 4
/** Si la revista tarda menos que esto, no vale la pena enseñar el skeleton un instante. */
const MIN_SKELETON = 700

const TEXT = {
  es: { loading: 'Preparando la revista', pages: 'páginas' },
  en: { loading: 'Preparing the magazine', pages: 'pages' },
}

/**
 * Descarga las fotos de una revista. Empieza cuando la sección está cerca de la pantalla
 * (o pasados unos segundos, para adelantar trabajo) y reporta el progreso 0–100.
 */
function useMagazineImages(pages: MagPage[], box: React.RefObject<HTMLDivElement | null>) {
  const srcs = useMemo(() => magazineImages(pages), [pages])
  // Se evalúa una sola vez al montar: si se recalculara en cada render, al terminar la última
  // foto cambiaría a true y cancelaría el propio efecto antes de marcar la revista como lista.
  const [cached] = useState(() => srcs.every(isImageLoaded))
  const [ready, setReady] = useState(cached)
  const [progress, setProgress] = useState(cached ? 100 : 0)

  useEffect(() => {
    if (cached) return
    let cancelled = false
    let started = false
    const start = () => {
      if (started) return
      started = true
      const t0 = performance.now()
      let n = 0
      Promise.all(
        srcs.map((s) =>
          loadImage(s).then(() => {
            n++
            if (!cancelled) setProgress(Math.round((n / srcs.length) * 100))
          }),
        ),
      ).then(() => {
        const wait = Math.max(0, MIN_SKELETON - (performance.now() - t0))
        setTimeout(() => !cancelled && setReady(true), wait)
      })
    }
    // Cerca de la pantalla → empieza ya. Si no, se adelanta igual a los 3.5 s.
    const io = new IntersectionObserver(([e]) => e.isIntersecting && start(), { rootMargin: '900px 0px' })
    if (box.current) io.observe(box.current)
    const timer = setTimeout(start, 3500)
    return () => {
      cancelled = true
      io.disconnect()
      clearTimeout(timer)
    }
  }, [srcs, cached, box])

  return { ready, progress, skipped: cached }
}

/** Silueta de la revista cerrada (portada + barra de controles) con el libro animado al centro. */
function MagazineSkeleton({ W, H, progress, lang, count }: { W: number; H: number; progress: number; lang: 'es' | 'en'; count: number }) {
  const t = TEXT[lang]
  return (
    <div className="flex flex-col items-center gap-5" role="status" aria-live="polite">
      <div
        className="sm-skel flex flex-col rounded-[4px] bg-white/[.06] p-[7%] shadow-2xl shadow-black/30 ring-1 ring-white/10"
        style={{ width: W, height: H }}
      >
        {/* Cabecera de portada */}
        <div className="sm-bone h-[3%] w-1/3" />
        <div className="sm-bone mt-[4%] h-[9%] w-3/4 rounded-lg" />

        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          <BookFlip className="h-16 w-24 sm:h-20 sm:w-28" />
          <div>
            <p className="text-sm font-extrabold text-white/90">{t.loading}…</p>
            <p className="mt-1 text-xs tabular-nums text-white/50">
              {count} {t.pages} · {progress}%
            </p>
          </div>
          <div className="h-1 w-2/5 overflow-hidden rounded-full bg-white/10">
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

/** La misma revista de /magazine, pero dimensionada para vivir dentro de una sección de la landing. */
export default function EmbeddedMagazine({ pages, sound, lang = 'es' }: { pages: MagPage[]; sound: boolean; lang?: 'es' | 'en' }) {
  const box = useRef<HTMLDivElement>(null)
  const [cw, setCw] = useState(0)
  const [vh, setVh] = useState(window.innerHeight)
  const [vw, setVw] = useState(window.innerWidth)
  const [visible, setVisible] = useState(false)
  const { ready, progress, skipped } = useMagazineImages(pages, box)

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

  const mode: Mode = cw >= 800 && vw / vh >= 1.05 ? 'spread' : 'single'
  const maxH = Math.min(vh * 0.8, 860) - 90 // deja espacio para los controles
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
            <MagBook
              key={mode}
              pages={pages}
              mode={mode}
              W={W}
              H={H}
              startPage={0}
              onPageChange={() => undefined}
              sound={sound}
              visible={visible}
              lang={lang}
            />
          </div>
        ) : (
          <MagazineSkeleton W={W} H={H} progress={progress} lang={lang} count={pages.length} />
        ))}
    </div>
  )
}
