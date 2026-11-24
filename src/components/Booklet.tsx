import { useCallback, useEffect, useState } from 'react'
import type { Page } from '../data/content'

function PageView({ page }: { page: Page }) {
  switch (page.kind) {
    case 'cover':
      return (
        <div className="relative h-full overflow-hidden rounded-2xl">
          <img src={page.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-school-900 via-school-900/40 to-transparent" />
          <div className="relative flex h-full flex-col justify-end p-10 text-paper">
            <span className="mb-4 h-1 w-16 bg-school-gold" />
            <h1 className="font-display text-5xl font-extrabold leading-none md:text-7xl">{page.title}</h1>
            <p className="mt-4 text-lg text-paper/80">{page.subtitle}</p>
          </div>
        </div>
      )
    case 'text-image':
      return (
        <div className="grid h-full gap-8 rounded-2xl bg-paper p-8 md:grid-cols-2 md:p-12">
          <div className="flex flex-col justify-center">
            <h2 className="font-display text-4xl font-extrabold text-school-900">{page.title}</h2>
            <span className="my-5 h-1 w-12 bg-school-gold" />
            <p className="text-lg leading-relaxed text-stone-700">{page.body}</p>
          </div>
          <figure className="flex flex-col">
            <img src={page.image} alt={page.caption ?? ''} className="h-full min-h-48 w-full rounded-xl object-cover" />
            {page.caption && <figcaption className="mt-2 text-sm text-stone-500">{page.caption}</figcaption>}
          </figure>
        </div>
      )
    case 'video':
      return (
        <div className="flex h-full flex-col rounded-2xl bg-school-900 p-8 text-paper md:p-12">
          <h2 className="font-display text-4xl font-extrabold">{page.title}</h2>
          <p className="mt-3 max-w-xl text-paper/75">{page.body}</p>
          <video
            className="mt-6 min-h-0 w-full flex-1 rounded-xl bg-black object-cover"
            src={page.video}
            poster={page.poster}
            controls
            playsInline
            preload="auto"
          />
        </div>
      )
    case 'gallery':
      return (
        <div className="flex h-full flex-col rounded-2xl bg-paper p-8 md:p-12">
          <h2 className="font-display text-4xl font-extrabold text-school-900">{page.title}</h2>
          <div className="mt-6 grid min-h-0 flex-1 grid-cols-2 gap-4">
            {page.images.map((src) => (
              <img key={src} src={src} alt="" loading="lazy" className="h-full w-full rounded-xl object-cover" />
            ))}
          </div>
        </div>
      )
    case 'back':
      return (
        <div className="flex h-full flex-col items-center justify-center rounded-2xl bg-school-700 p-10 text-center text-paper">
          <h2 className="font-display text-5xl font-extrabold">{page.title}</h2>
          <span className="my-6 h-1 w-16 bg-school-gold" />
          {page.lines.map((l) => (
            <p key={l} className="text-lg text-paper/85">{l}</p>
          ))}
        </div>
      )
  }
}

export default function Booklet({ pages }: { pages: Page[] }) {
  const [index, setIndex] = useState(0)
  const go = useCallback(
    (d: number) => setIndex((i) => Math.min(pages.length - 1, Math.max(0, i + d))),
    [pages.length],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  // Swipe en móvil
  const [touchX, setTouchX] = useState<number | null>(null)

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-stone-900 p-4 font-sans">
      <div
        className="relative aspect-[3/4] w-full max-w-4xl md:aspect-[16/10]"
        onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX === null) return
          const dx = e.changedTouches[0].clientX - touchX
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
          setTouchX(null)
        }}
      >
        {/* Sombra de "páginas" detrás */}
        <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-2xl bg-stone-700" />
        <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-2xl bg-stone-600" />
        <div key={index} className="animate-page-in absolute inset-0 shadow-2xl">
          <PageView page={pages[index]} />
        </div>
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
          {pages.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Ir a página ${i + 1}`}
              className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-school-gold' : 'w-2 bg-white/30'}`}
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
      <div className="flex gap-6 text-sm text-paper/60">
        <a href="/interactive" className="underline-offset-4 hover:text-paper hover:underline">✨ Versión interactiva</a>
        <a href="/magazine" className="underline-offset-4 hover:text-paper hover:underline">📖 Hojear la revista</a>
        <a href="/semimaga" className="underline-offset-4 hover:text-paper hover:underline">🏫 Landing + revistas</a>
        <a href="/booklet" className="underline-offset-4 hover:text-paper hover:underline">📚 Solo revistas</a>
      </div>
    </main>
  )
}
