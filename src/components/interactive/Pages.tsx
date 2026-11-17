import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { IPage } from '../../data/interactive'

export type PageProps<K extends IPage['kind']> = {
  page: Extract<IPage, { kind: K }>
  name: string
  setName: (n: string) => void
  complete: () => void
  next: () => void
}

/* ───────────── Portada: pide el nombre para personalizar ───────────── */
function Cover({ page, name, setName, complete, next }: PageProps<'cover'>) {
  const [draft, setDraft] = useState(name)
  const start = (e: FormEvent) => {
    e.preventDefault()
    setName(draft.trim())
    complete()
    next()
  }
  return (
    <div className="relative h-full overflow-hidden rounded-2xl">
      <img src={page.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-school-900 via-school-900/50 to-transparent" />
      <div className="relative flex h-full flex-col justify-end p-8 text-paper md:p-10">
        <span className="mb-4 h-1 w-16 bg-school-gold" />
        <h1 className="font-display text-5xl font-extrabold leading-none md:text-7xl">{page.title}</h1>
        <p className="mt-4 text-lg text-paper/80">{page.subtitle}</p>
        <form onSubmit={start} className="mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="visitor-name">Tu nombre</label>
          <input
            id="visitor-name"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="¿Cómo te llamas?"
            maxLength={40}
            className="flex-1 rounded-full bg-white/15 px-5 py-3 text-paper placeholder:text-paper/60 outline-none ring-school-gold backdrop-blur focus:ring-2"
          />
          <button className="rounded-full bg-school-gold px-6 py-3 font-semibold text-school-900 transition hover:brightness-110">
            Comenzar recorrido →
          </button>
        </form>
      </div>
    </div>
  )
}

/* ───────────── Valores: tarjetas que se voltean ───────────── */
function Values({ page, name, complete }: PageProps<'values'>) {
  const [flipped, setFlipped] = useState<Set<number>>(new Set())
  const toggle = (i: number) =>
    setFlipped((s) => {
      const n = new Set(s)
      if (n.has(i)) n.delete(i)
      else n.add(i)
      return n
    })
  const seenAll = useRef(new Set<number>())
  useEffect(() => {
    flipped.forEach((i) => seenAll.current.add(i))
    if (seenAll.current.size === page.cards.length) complete()
  }, [flipped, page.cards.length, complete])

  return (
    <div className="flex h-full flex-col rounded-2xl bg-paper p-8 md:p-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-school-700">
        {name ? `Hola, ${name} 👋` : 'Bienvenidos'}
      </p>
      <h2 className="mt-1 font-display text-4xl font-extrabold text-school-900">{page.title}</h2>
      <span className="my-4 h-1 w-12 bg-school-gold" />
      <p className="text-stone-600">{page.intro}</p>
      <div className="mt-6 grid flex-1 gap-4 sm:grid-cols-3">
        {page.cards.map((c, i) => (
          <button
            key={c.title}
            onClick={() => toggle(i)}
            aria-pressed={flipped.has(i)}
            className="flip-card min-h-40 text-left"
          >
            <div className={`flip-inner h-full min-h-40 ${flipped.has(i) ? 'is-flipped' : ''}`}>
              <div className="flip-face flex flex-col items-center justify-center rounded-xl bg-school-900 p-5 text-center text-paper shadow-lg transition hover:-translate-y-0.5">
                <span className="text-4xl">{c.icon}</span>
                <span className="mt-3 font-display text-2xl font-bold">{c.title}</span>
                <span className="mt-2 text-xs text-paper/60">Toca para voltear</span>
              </div>
              <div className="flip-face flip-back flex items-center justify-center rounded-xl bg-school-gold p-5 text-center text-school-900 shadow-lg">
                <p className="font-medium leading-snug">{c.back}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

/* ───────────── Niveles: pestañas ───────────── */
function Levels({ page, complete }: PageProps<'levels'>) {
  const [tab, setTab] = useState(0)
  const visited = useRef(new Set([0]))
  const select = (i: number) => {
    setTab(i)
    visited.current.add(i)
    if (visited.current.size >= 2) complete()
  }
  const l = page.levels[tab]
  return (
    <div className="flex h-full flex-col rounded-2xl bg-paper p-8 md:p-12">
      <h2 className="font-display text-4xl font-extrabold text-school-900">{page.title}</h2>
      <div role="tablist" className="mt-5 flex flex-wrap gap-2">
        {page.levels.map((lv, i) => (
          <button
            key={lv.name}
            role="tab"
            aria-selected={i === tab}
            onClick={() => select(i)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
              i === tab ? 'bg-school-900 text-paper' : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
            }`}
          >
            {lv.name}
          </button>
        ))}
      </div>
      <div key={tab} role="tabpanel" className="animate-pop mt-6 grid flex-1 gap-6 md:grid-cols-2">
        <div className="flex flex-col justify-center">
          <span className="w-fit rounded-full bg-school-gold/25 px-3 py-1 text-xs font-bold text-school-900">{l.ages}</span>
          <p className="mt-3 text-lg leading-relaxed text-stone-700">{l.body}</p>
          <ul className="mt-4 space-y-2">
            {l.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2 text-stone-700">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-school-700 text-xs text-paper">✓</span>
                {h}
              </li>
            ))}
          </ul>
        </div>
        <img src={l.image} alt={l.name} className="h-full min-h-48 w-full rounded-xl object-cover" />
      </div>
    </div>
  )
}

/* ───────────── Video con capítulos ───────────── */
function VideoPage({ page, complete }: PageProps<'video'>) {
  const ref = useRef<HTMLVideoElement>(null)
  const [current, setCurrent] = useState(0)
  const jump = (t: number) => {
    const v = ref.current
    if (!v) return
    v.currentTime = t
    v.play().catch(() => undefined)
    complete()
  }
  const active = page.chapters.reduce((acc, c, i) => (current >= c.time ? i : acc), 0)
  return (
    <div className="flex h-full flex-col rounded-2xl bg-school-900 p-8 text-paper md:p-12">
      <h2 className="font-display text-4xl font-extrabold">{page.title}</h2>
      <p className="mt-3 max-w-xl text-paper/75">{page.body}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {page.chapters.map((c, i) => (
          <button
            key={c.label}
            onClick={() => jump(c.time)}
            className={`rounded-full px-4 py-1.5 text-sm transition ${
              i === active ? 'bg-school-gold font-semibold text-school-900' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <video
        ref={ref}
        className="mt-5 min-h-0 w-full flex-1 rounded-xl bg-black object-cover"
        src={page.video}
        poster={page.poster}
        controls
        playsInline
        preload="auto"
        onPlay={complete}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
      />
    </div>
  )
}

/* ───────────── Galería con visor ───────────── */
function Gallery({ page, complete }: PageProps<'gallery'>) {
  const [open, setOpen] = useState<number | null>(null)
  const n = page.items.length
  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((o) => (o === null ? o : (o + 1) % n))
      if (e.key === 'ArrowLeft') setOpen((o) => (o === null ? o : (o - 1 + n) % n))
      e.stopImmediatePropagation()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open, n])

  const item = open !== null ? page.items[open] : null
  return (
    <div className="relative flex h-full flex-col rounded-2xl bg-paper p-8 md:p-12">
      <h2 className="font-display text-4xl font-extrabold text-school-900">{page.title}</h2>
      <p className="mt-2 text-stone-600">{page.hint}</p>
      <div className="mt-6 grid min-h-0 flex-1 grid-cols-2 gap-4">
        {page.items.map((it, i) => (
          <button
            key={it.src}
            onClick={() => {
              setOpen(i)
              complete()
            }}
            className="group relative min-h-28 overflow-hidden rounded-xl"
          >
            <img src={it.src} alt={it.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-school-900/90 to-transparent p-3 text-left font-semibold text-paper">
              {it.title}
            </span>
          </button>
        ))}
      </div>

      {item && (
        <div
          className="animate-pop absolute inset-0 z-10 flex flex-col rounded-2xl bg-school-900/95 p-6 text-paper backdrop-blur"
          role="dialog"
          aria-label={item.title}
          onClick={() => setOpen(null)}
        >
          <button className="ml-auto rounded-full bg-white/10 px-3 py-1 text-sm hover:bg-white/20" aria-label="Cerrar">
            ✕ Cerrar
          </button>
          <div className="mt-3 flex min-h-0 flex-1 flex-col" onClick={(e) => e.stopPropagation()}>
            <img src={item.src} alt={item.title} className="min-h-0 w-full flex-1 rounded-xl object-cover" />
            <div className="mt-4 flex items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-bold">{item.title}</h3>
                <p className="text-paper/75">{item.body}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button onClick={() => setOpen((open! - 1 + n) % n)} className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20" aria-label="Anterior">←</button>
                <button onClick={() => setOpen((open! + 1) % n)} className="rounded-full bg-school-gold px-4 py-2 text-school-900 hover:brightness-110" aria-label="Siguiente">→</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ───────────── Trivia ───────────── */
function Quiz({ page, name, complete }: PageProps<'quiz'>) {
  const [qi, setQi] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const q = page.questions[qi]
  const total = page.questions.length

  const pick = (i: number) => {
    if (picked !== null) return
    setPicked(i)
    if (i === q.answer) setScore((s) => s + 1)
  }
  const advance = () => {
    if (qi + 1 < total) {
      setQi(qi + 1)
      setPicked(null)
    } else {
      setFinished(true)
      complete()
    }
  }
  const reset = () => {
    setQi(0)
    setPicked(null)
    setScore(0)
    setFinished(false)
  }

  if (finished) {
    const perfect = score === total
    return (
      <div className="animate-pop flex h-full flex-col items-center justify-center rounded-2xl bg-school-700 p-10 text-center text-paper">
        <span className="text-6xl">{perfect ? '🏆' : score > 0 ? '🎉' : '📖'}</span>
        <h2 className="mt-4 font-display text-4xl font-extrabold">
          {score} / {total}
        </h2>
        <p className="mt-3 max-w-sm text-paper/85">
          {perfect
            ? `¡Perfecto${name ? `, ${name}` : ''}! Ya eres parte de la familia La Paz.`
            : '¡Buen intento! Revisa las páginas anteriores e inténtalo de nuevo.'}
        </p>
        <button onClick={reset} className="mt-6 rounded-full bg-white/15 px-5 py-2 hover:bg-white/25">
          Reintentar
        </button>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col rounded-2xl bg-paper p-8 md:p-12">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-extrabold text-school-900 md:text-4xl">{page.title}</h2>
        <span className="rounded-full bg-stone-200 px-3 py-1 text-sm tabular-nums text-stone-700">
          {qi + 1}/{total}
        </span>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-stone-200">
        <div className="h-full bg-school-gold transition-[width] duration-500" style={{ width: `${(qi / total) * 100}%` }} />
      </div>
      <div key={qi} className="animate-pop mt-6 flex flex-1 flex-col">
        <p className="text-xl font-semibold text-stone-800">{q.q}</p>
        <div className="mt-5 grid gap-3">
          {q.options.map((o, i) => {
            const state =
              picked === null ? 'idle' : i === q.answer ? 'right' : i === picked ? 'wrong' : 'dim'
            return (
              <button
                key={o}
                onClick={() => pick(i)}
                disabled={picked !== null}
                className={`rounded-xl border-2 px-5 py-3 text-left font-medium transition ${
                  {
                    idle: 'border-stone-200 bg-white hover:border-school-700',
                    right: 'border-emerald-500 bg-emerald-50 text-emerald-900',
                    wrong: 'animate-shake border-rose-500 bg-rose-50 text-rose-900',
                    dim: 'border-stone-200 bg-white opacity-50',
                  }[state]
                }`}
              >
                {o} {state === 'right' && '✓'} {state === 'wrong' && '✗'}
              </button>
            )
          })}
        </div>
        {picked !== null && (
          <div className="animate-pop mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
            <p className="text-stone-600">{q.explain}</p>
            <button onClick={advance} className="rounded-full bg-school-900 px-5 py-2 font-medium text-paper hover:bg-school-700">
              {qi + 1 < total ? 'Siguiente pregunta →' : 'Ver resultado'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ───────────── Contacto / agenda tu visita ───────────── */
function Contact({ page, name, complete }: PageProps<'contact'>) {
  const [form, setForm] = useState({ name, level: page.levels[0], date: '' })
  const [sent, setSent] = useState(false)
  const [copied, setCopied] = useState(false)
  useEffect(() => setForm((f) => ({ ...f, name: f.name || name })), [name])

  const today = new Date().toISOString().slice(0, 10)
  const mailto = `mailto:${page.email}?subject=${encodeURIComponent(
    `Solicitud de visita – ${form.level}`,
  )}&body=${encodeURIComponent(
    `Hola, soy ${form.name}. Me gustaría agendar una visita para ${form.level}${
      form.date ? ` el ${form.date}` : ''
    }.`,
  )}`

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSent(true)
    complete()
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(page.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* el portapapeles puede no estar disponible */
    }
  }

  return (
    <div className="grid h-full gap-8 rounded-2xl bg-school-700 p-8 text-paper md:grid-cols-2 md:p-12">
      <div className="flex flex-col justify-center">
        <h2 className="font-display text-4xl font-extrabold md:text-5xl">{page.title}</h2>
        <span className="my-5 h-1 w-16 bg-school-gold" />
        {page.lines.map((l) => (
          <p key={l} className="text-lg text-paper/85">{l}</p>
        ))}
        <button onClick={copy} className="mt-3 w-fit rounded-full bg-white/10 px-4 py-2 text-left text-sm hover:bg-white/20">
          {copied ? '✓ Copiado' : `📋 ${page.email}`}
        </button>
      </div>

      {sent ? (
        <div className="animate-pop flex flex-col items-center justify-center rounded-xl bg-paper p-6 text-center text-school-900">
          <span className="text-5xl">📅</span>
          <p className="mt-3 font-display text-2xl font-bold">¡Gracias{form.name ? `, ${form.name}` : ''}!</p>
          <p className="mt-2 text-stone-600">
            Envía tu solicitud por correo para confirmar tu visita a {form.level}
            {form.date ? ` el ${form.date}` : ''}.
          </p>
          <a href={mailto} className="mt-5 rounded-full bg-school-gold px-5 py-2 font-semibold text-school-900 hover:brightness-110">
            Abrir correo ✉️
          </a>
          <button onClick={() => setSent(false)} className="mt-3 text-sm text-stone-500 underline">
            Editar datos
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col justify-center gap-4 rounded-xl bg-paper p-6 text-stone-800">
          <label className="text-sm font-semibold">
            Nombre
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-school-700"
            />
          </label>
          <fieldset className="text-sm font-semibold">
            <legend>Nivel de interés</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {page.levels.map((lv) => (
                <button
                  type="button"
                  key={lv}
                  onClick={() => setForm({ ...form, level: lv })}
                  aria-pressed={form.level === lv}
                  className={`rounded-full px-4 py-1.5 font-medium transition ${
                    form.level === lv ? 'bg-school-900 text-paper' : 'bg-stone-200 hover:bg-stone-300'
                  }`}
                >
                  {lv}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="text-sm font-semibold">
            Fecha preferida
            <input
              type="date"
              min={today}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-school-700"
            />
          </label>
          <button className="rounded-full bg-school-900 py-2.5 font-semibold text-paper hover:bg-school-700">
            Solicitar visita
          </button>
        </form>
      )}
    </div>
  )
}

export function PageView(props: { page: IPage } & Omit<PageProps<IPage['kind']>, 'page'>) {
  const { page, ...rest } = props
  switch (page.kind) {
    case 'cover': return <Cover page={page} {...rest} />
    case 'values': return <Values page={page} {...rest} />
    case 'levels': return <Levels page={page} {...rest} />
    case 'video': return <VideoPage page={page} {...rest} />
    case 'gallery': return <Gallery page={page} {...rest} />
    case 'quiz': return <Quiz page={page} {...rest} />
    case 'contact': return <Contact page={page} {...rest} />
  }
}

