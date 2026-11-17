import { useEffect, useRef, useState } from 'react'
import { pageLabel } from '../../data/interactive'
import type { IPage } from '../../data/interactive'
import { PageView } from './Pages'
import Toc from './Toc'
import type { LayoutProps } from './types'

/** Cada sección entra con una animación distinta al hacer scroll. */
const ANIM: Record<IPage['kind'], string> = {
  cover: 'none',
  values: 'fade-up',
  levels: 'slide-left',
  video: 'zoom',
  gallery: 'slide-right',
  quiz: 'tilt',
  contact: 'fade-up',
}

/** Versión de celular: una sola página que se recorre hacia abajo. */
export default function ScrollBooklet({ pages, name, setName, done, completeFor }: LayoutProps) {
  const sections = useRef<(HTMLElement | null)[]>([])
  const progressBar = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const [pastCover, setPastCover] = useState(false)
  const [tocOpen, setTocOpen] = useState(false)

  const scrollTo = (i: number) => sections.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  // Revela cada sección la primera vez que entra en pantalla.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )
    sections.current.forEach((s) => s && io.observe(s))
    return () => io.disconnect()
  }, [])

  // Sección actual (la que cruza el centro de la pantalla).
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setCurrent(Number((e.target as HTMLElement).dataset.index))
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.current.forEach((s) => s && io.observe(s))
    return () => io.disconnect()
  }, [])

  // Barra de lectura + parallax de la portada (sin re-renderizar en cada scroll).
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (progressBar.current) progressBar.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`
      const cover = sections.current[0]
      if (cover) {
        const p = Math.min(1, y / cover.offsetHeight)
        cover.style.setProperty('--cover-p', String(p))
      }
      setPastCover(y > window.innerHeight * 0.6)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  const explored = Math.round((done.size / pages.length) * 100)

  return (
    <main className="scroll-mode min-h-dvh bg-stone-900 font-sans text-paper">
      {/* Barra superior fija */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          pastCover ? 'bg-school-900/90 shadow-lg backdrop-blur' : 'bg-transparent'
        }`}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            onClick={() => setTocOpen(true)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur"
            aria-label="Abrir índice"
          >
            ☰
          </button>
          <p
            key={current}
            className={`animate-pop min-w-0 flex-1 truncate font-display text-lg font-bold transition-opacity ${
              pastCover ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {pageLabel(pages[current])}
          </p>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold tabular-nums transition-colors ${
              explored === 100 ? 'bg-emerald-500 text-white' : 'bg-white/15'
            }`}
          >
            {explored === 100 ? '✓ 100%' : `${explored}%`}
          </span>
        </div>
        <div className="h-0.5 bg-white/10">
          <div ref={progressBar} className="h-full origin-left bg-school-gold" style={{ transform: 'scaleX(0)' }} />
        </div>
      </header>

      {pages.map((page, i) => {
        const isCover = page.kind === 'cover'
        return (
          <section
            key={i}
            ref={(el) => {
              sections.current[i] = el
            }}
            data-index={i}
            data-anim={ANIM[page.kind]}
            className={isCover ? 'scroll-cover relative h-[100svh]' : 'reveal scroll-mt-16 px-4 pb-10 pt-4'}
          >
            {!isCover && (
              <p className="reveal-label mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-paper/45">
                <span className="tabular-nums text-school-gold">{String(i).padStart(2, '0')}</span>
                <span className="h-px flex-1 bg-white/15" />
                {done.has(i) && <span className="animate-pop text-emerald-400">✓ Explorada</span>}
              </p>
            )}
            <div className={isCover ? 'h-full' : 'overflow-hidden rounded-2xl shadow-2xl'}>
              <PageView
                page={page}
                name={name}
                setName={setName}
                complete={completeFor(i)}
                next={() => scrollTo(i + 1)}
              />
            </div>
            {isCover && (
              <button
                onClick={() => scrollTo(1)}
                className="scroll-hint absolute inset-x-0 bottom-3 mx-auto flex w-fit flex-col items-center text-xs text-paper/70"
                aria-label="Bajar a la siguiente sección"
              >
                Desliza
                <span className="animate-bounce text-xl">↓</span>
              </button>
            )}
          </section>
        )
      })}

      <footer className="px-4 pb-24 pt-6 text-center text-sm text-paper/50">
        <p>Colegio La Paz · 2026–2027</p>
        <a href="/" className="mt-2 inline-block underline underline-offset-4">Ver versión clásica</a>
      </footer>

      {/* Volver arriba */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Volver arriba"
        className={`fixed bottom-5 right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-school-gold text-xl text-school-900 shadow-xl transition-all duration-300 ${
          pastCover ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
        }`}
      >
        ↑
      </button>

      {tocOpen && <Toc pages={pages} current={current} done={done} onSelect={scrollTo} onClose={() => setTocOpen(false)} />}
    </main>
  )
}
