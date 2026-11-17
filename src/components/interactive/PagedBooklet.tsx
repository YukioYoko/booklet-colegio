import { useCallback, useEffect, useState } from 'react'
import { pageLabel } from '../../data/interactive'
import { PageView } from './Pages'
import Toc from './Toc'
import type { LayoutProps } from './types'

/** Versión de computadora: libro con páginas que se voltean. */
export default function PagedBooklet({ pages, name, setName, done, completeFor }: LayoutProps) {
  const [index, setIndex] = useState(0)
  const [tocOpen, setTocOpen] = useState(false)
  const [dir, setDir] = useState(1)

  const goTo = useCallback(
    (i: number) => {
      const target = Math.min(pages.length - 1, Math.max(0, i))
      setDir(target >= index ? 1 : -1)
      setIndex(target)
    },
    [pages.length, index],
  )
  const go = useCallback((d: number) => goTo(index + d), [goTo, index])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [contenteditable]')) return
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'Escape') setTocOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  const [touchX, setTouchX] = useState<number | null>(null)
  const explored = Math.round((done.size / pages.length) * 100)

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-stone-900 p-4 font-sans">
      <header className="flex w-full max-w-4xl items-center justify-between gap-4 text-paper">
        <button onClick={() => setTocOpen(true)} className="rounded-full bg-white/10 px-4 py-2 text-sm transition hover:bg-white/20">
          ☰ Índice
        </button>
        <div className="flex flex-1 items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15" title="Progreso de exploración">
            <div className="h-full rounded-full bg-school-gold transition-[width] duration-500" style={{ width: `${explored}%` }} />
          </div>
          <span className="text-xs tabular-nums text-paper/70">{explored}% explorado</span>
        </div>
        <a href="/" className="hidden text-sm text-paper/60 underline-offset-4 hover:text-paper hover:underline sm:block">
          Versión clásica
        </a>
      </header>

      <div
        className="relative aspect-[3/4] w-full max-w-4xl md:aspect-[16/10]"
        onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX === null) return
          const dx = e.changedTouches[0].clientX - touchX
          if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1)
          setTouchX(null)
        }}
      >
        <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-2xl bg-stone-700" />
        <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-2xl bg-stone-600" />
        <div
          key={index}
          className={`absolute inset-0 overflow-y-auto rounded-2xl shadow-2xl ${dir > 0 ? 'animate-page-in' : 'animate-page-back'}`}
        >
          <PageView page={pages[index]} name={name} setName={setName} complete={completeFor(index)} next={() => go(1)} />
        </div>
        {done.has(index) && (
          <span className="animate-pop pointer-events-none absolute right-3 top-3 z-20 rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white shadow">
            ✓ Explorada
          </span>
        )}
      </div>

      <nav className="flex items-center gap-4 text-paper">
        <button
          onClick={() => go(-1)}
          disabled={index === 0}
          className="rounded-full bg-white/10 px-5 py-2 transition hover:bg-white/20 disabled:opacity-30"
        >
          ← Anterior
        </button>
        <div className="flex gap-2">
          {pages.map((p, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Ir a ${pageLabel(p)}`}
              className={`h-2 rounded-full transition-all ${
                i === index ? 'w-6 bg-school-gold' : done.has(i) ? 'w-2 bg-emerald-400' : 'w-2 bg-white/30'
              }`}
            />
          ))}
        </div>
        <button
          onClick={() => go(1)}
          disabled={index === pages.length - 1}
          className="rounded-full bg-school-gold px-5 py-2 font-medium text-school-900 transition hover:brightness-110 disabled:opacity-30"
        >
          Siguiente →
        </button>
      </nav>

      {tocOpen && <Toc pages={pages} current={index} done={done} onSelect={goTo} onClose={() => setTocOpen(false)} />}
    </main>
  )
}
