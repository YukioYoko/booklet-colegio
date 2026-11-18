import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ElementType, ReactNode } from 'react'
import { CONTACT, IMG, LOGO, ejeColors, galleryFiles, galleryImg, landing, magazines, valueColors, waLink, wix } from '../../data/semimaga'
import type { Lang, Seg } from '../../data/semimaga'
import { WhatsAppIcon } from '../magazine/MagazinePages'
import EmbeddedMagazine from './EmbeddedMagazine'

/* ───────────── Aparición suave al hacer scroll ───────────── */
function Reveal({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
}: {
  children: ReactNode
  delay?: number
  className?: string
  as?: ElementType
}) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('is-in')
          io.disconnect()
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`sm-reveal ${className}`} style={{ '--d': `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  )
}

/** Texto con palabras resaltadas (como los carteles de Misión y Visión del colegio). */
function Highlighted({ segs }: { segs: Seg[] }) {
  return (
    <>
      {segs.map((s, i) =>
        s.em ? (
          <span key={i} className="sm-hl font-extrabold text-school-900">
            {s.t}
          </span>
        ) : (
          <span key={i}>{s.t}</span>
        ),
      )}
    </>
  )
}

function SectionTitle({ kicker, title, light }: { kicker: string; title: ReactNode; light?: boolean }) {
  return (
    <Reveal className="mb-10 text-center">
      <p className={`text-sm font-extrabold uppercase tracking-[0.25em] ${light ? 'text-school-gold' : 'text-school-700'}`}>{kicker}</p>
      <h2 className={`mt-2 text-4xl font-black tracking-tight md:text-5xl ${light ? 'text-white' : 'text-school-900'}`}>{title}</h2>
    </Reveal>
  )
}

/* ───────────── Idioma ───────────── */
const LANG_KEY = 'clp-lang'

/** Español por defecto. `?lang=en` en la dirección o la última elección del visitante lo cambian. */
function initialLang(): Lang {
  const q = new URLSearchParams(window.location.search).get('lang')
  if (q === 'en' || q === 'es') return q
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === 'en' || saved === 'es') return saved
  } catch {
    /* sin almacenamiento */
  }
  return 'es'
}

function LangPill({ lang, onChange, label }: { lang: Lang; onChange: (l: Lang) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="relative grid grid-cols-2 rounded-full bg-school-900/[0.06] p-1 ring-1 ring-school-900/10 backdrop-blur">
      <span
        aria-hidden="true"
        className="absolute bottom-1 left-1 top-1 w-[calc(50%-0.25rem)] rounded-full bg-school-900 shadow-md transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
        style={{ transform: lang === 'en' ? 'translateX(100%)' : 'none' }}
      />
      {(['es', 'en'] as Lang[]).map((l) => (
        <button
          key={l}
          role="radio"
          aria-checked={lang === l}
          lang={l}
          title={l === 'es' ? 'Español' : 'English'}
          onClick={() => onChange(l)}
          className={`relative z-10 w-11 rounded-full py-1.5 text-xs font-black tracking-wider transition-colors duration-300 md:w-12 md:text-sm ${
            lang === l ? 'text-white' : 'text-school-900/60 hover:text-school-900'
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

/* ───────────── Página ───────────── */
type Level = 'preescolar' | 'primaria'

export default function SemiMaga() {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const [level, setLevel] = useState<Level>('preescolar')
  const [sound, setSound] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const root = useRef<HTMLElement>(null)
  const t = landing[lang]

  const setLang = (l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem(LANG_KEY, l)
    } catch {
      /* sin almacenamiento */
    }
  }

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = lang === 'es' ? 'Colegio La Paz · Formamos personas' : 'Colegio La Paz · We shape people'
  }, [lang])

  // Parallax suave del collage del hero + barra superior que se vuelve sólida.
  useEffect(() => {
    document.body.style.background = '#f6f7fc'
    let raf = 0
    const on = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        root.current?.style.setProperty('--sy', String(Math.min(window.scrollY, 900)))
        setScrolled(window.scrollY > 24)
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => {
      window.removeEventListener('scroll', on)
      cancelAnimationFrame(raf)
      document.body.style.background = ''
    }
  }, [])

  const pickLevel = (l: Level) => {
    setLevel(l)
    document.getElementById('revistas-selector')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const nav = [
    { href: '#nosotros', label: t.nav.about },
    { href: '#valores', label: t.nav.values },
    { href: '#revistas-selector', label: t.nav.magazines },
    { href: '#contacto', label: t.nav.contact },
  ]

  return (
    <main ref={root} className="lapaz min-h-dvh overflow-x-clip bg-[#f6f7fc] font-sans text-slate-700 antialiased">
      {/* ── Barra superior ── */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? 'bg-white/80 shadow-[0_8px_30px_rgb(20_23_155/0.08)] backdrop-blur-xl' : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 md:h-20">
          <a href="#inicio" aria-label="Colegio La Paz" className="shrink-0">
            <img src={LOGO} alt="Colegio La Paz" className="h-8 w-auto sm:h-9 md:h-11" />
          </a>
          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="rounded-full px-4 py-2 text-sm font-bold text-school-900/70 transition hover:bg-school-900/5 hover:text-school-900">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LangPill lang={lang} onChange={setLang} label={t.langLabel} />
            <a
              href={waLink(t.wa.info)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full bg-school-900 px-3 py-2 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:shadow-lg sm:px-4"
            >
              <WhatsAppIcon className="h-4 w-4 [&>path:first-child]:fill-white [&>path:last-child]:fill-school-900" />
              <span className="hidden sm:inline">{t.info}</span>
            </a>
          </div>
        </div>
      </header>

      {/* Todo el contenido se vuelve a montar al cambiar de idioma: así reaparece con su animación suave. */}
      <div key={lang} className="sm-lang">
        {/* ── Hero ── */}
        <section id="inicio" className="relative isolate overflow-hidden pt-28 md:pt-36">
          <div className="sm-blob absolute -left-32 -top-24 -z-10 h-[28rem] w-[28rem] rounded-full bg-school-700/20 blur-3xl" />
          <div className="sm-blob absolute -right-24 top-40 -z-10 h-[24rem] w-[24rem] rounded-full bg-school-gold/25 blur-3xl [animation-delay:-6s]" />

          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 md:grid-cols-[1.05fr_1fr] md:pb-28">
            <div>
              <Reveal>
                <span className="inline-flex items-center gap-2 rounded-full bg-school-gold/15 px-4 py-1.5 text-sm font-extrabold text-[#2f7d1f]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-school-gold opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-school-gold" />
                  </span>
                  {t.enrollOpen}
                </span>
              </Reveal>
              <Reveal delay={120} as="h1" className="mt-5 text-5xl font-black leading-[1.02] tracking-tight text-school-900 md:text-7xl">
                {t.h1.pre}
                <span className="relative inline-block text-school-700">
                  {t.h1.highlight}
                  <svg className="sm-draw absolute -bottom-2 left-0 h-3 w-full text-school-gold" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M2 9 C 50 2, 120 2, 198 7" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                  </svg>
                </span>
                {t.h1.post}
              </Reveal>
              <Reveal delay={240} as="p" className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">
                {t.intro}
              </Reveal>
              <Reveal delay={360} className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => pickLevel('preescolar')}
                  className="group rounded-full bg-school-700 px-6 py-3.5 font-extrabold text-white shadow-[0_10px_30px_-8px_rgb(58_92_200/0.7)] transition hover:-translate-y-0.5"
                >
                  {t.ctaMagazines} <span className="inline-block transition group-hover:translate-y-0.5">↓</span>
                </button>
                <a
                  href={waLink(t.wa.visit)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-white px-6 py-3.5 font-extrabold text-school-900 shadow-sm ring-1 ring-school-900/10 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  {t.ctaVisit}
                </a>
              </Reveal>
            </div>

            {/* Collage */}
            <div className="relative mx-auto aspect-[1/1.05] w-full max-w-md md:max-w-none">
              <Reveal delay={150} className="absolute left-[8%] top-0 w-[62%]">
                <div className="sm-par" style={{ '--k': '-0.06' } as CSSProperties}>
                  <img src={wix(IMG.mariposaNino, 900, 1100)} alt={t.heroAlts[0]} className="sm-float aspect-[9/11] w-full rounded-[2rem] object-cover shadow-2xl" />
                </div>
              </Reveal>
              <Reveal delay={320} className="absolute bottom-[4%] left-0 w-[46%]">
                <div className="sm-par" style={{ '--k': '0.05' } as CSSProperties}>
                  <img
                    src={wix(IMG.desfile, 700, 500)}
                    alt={t.heroAlts[1]}
                    className="sm-float aspect-[7/5] w-full rounded-3xl object-cover shadow-xl ring-4 ring-white [animation-delay:-2s]"
                  />
                </div>
              </Reveal>
              <Reveal delay={480} className="absolute bottom-[14%] right-0 w-[44%]">
                <div className="sm-par" style={{ '--k': '-0.1' } as CSSProperties}>
                  <img
                    src={wix(IMG.robotica2, 700, 500)}
                    alt={t.heroAlts[2]}
                    className="sm-float aspect-[7/5] w-full rounded-3xl object-cover shadow-xl ring-4 ring-white [animation-delay:-4s]"
                  />
                </div>
              </Reveal>
              <Reveal delay={650} className="absolute right-[2%] top-[8%]">
                <div className="sm-float rounded-2xl bg-white px-4 py-3 shadow-xl [animation-delay:-1s]">
                  <p className="text-2xl font-black text-school-700">{t.badge.big}</p>
                  <p className="text-xs font-bold text-slate-500">{t.badge.small}</p>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Cinta en movimiento */}
          <div className="relative border-y border-school-900/5 bg-white py-4">
            <div className="sm-marquee flex w-max gap-10 whitespace-nowrap">
              {[...t.marquee, ...t.marquee].map((m, i) => (
                <span key={i} className="flex items-center gap-10 text-lg font-extrabold text-school-900/80">
                  {m}
                  <span className="h-2 w-2 rounded-full bg-school-gold" />
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ── Nosotros ── */}
        <section id="nosotros" className="scroll-mt-20 px-4 py-24">
          <div className="mx-auto max-w-6xl">
            <div className="grid items-center gap-12 md:grid-cols-2">
              <Reveal className="relative">
                <img src={wix(IMG.evento, 1000, 800)} alt={t.about.photoAlt} loading="lazy" decoding="async"className="aspect-[5/4] w-full rounded-[2rem] object-cover shadow-xl" />
                <div className="absolute -bottom-6 -right-4 rounded-3xl bg-school-900 px-6 py-5 text-white shadow-2xl md:-right-8">
                  <p className="text-sm font-bold text-white/70">{t.about.tagSmall}</p>
                  <p className="text-xl font-black">{t.about.tagBig}</p>
                </div>
              </Reveal>
              <div>
                <Reveal as="p" className="text-sm font-extrabold uppercase tracking-[0.25em] text-school-700">{t.about.kicker}</Reveal>
                <Reveal delay={100} as="h2" className="mt-2 text-4xl font-black tracking-tight text-school-900 md:text-5xl">
                  {t.about.title}
                </Reveal>
                <Reveal delay={200} as="p" className="mt-5 text-lg leading-relaxed text-slate-600">
                  {t.about.body}
                </Reveal>
                <div className="mt-8 grid grid-cols-2 gap-3">
                  {t.about.facts.map((f, i) => (
                    <Reveal key={f.label} delay={250 + i * 90} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-school-900/5 transition hover:-translate-y-1 hover:shadow-md">
                      <p className="text-2xl font-black text-school-700">{f.big}</p>
                      <p className="mt-1 text-sm font-semibold leading-snug text-slate-500">{f.label}</p>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>

            {t.history.length > 0 && (
              <div className="mt-24">
                <SectionTitle kicker={t.historyKicker} title={t.historyTitle} />
                <ol className="relative mx-auto max-w-3xl border-l-2 border-school-700/20 pl-8">
                  {t.history.map((h, i) => (
                    <Reveal as="li" key={h.year} delay={i * 80} className="relative mb-8">
                      <span className="absolute -left-[2.6rem] top-1 h-4 w-4 rounded-full border-4 border-white bg-school-gold shadow" />
                      <p className="text-xl font-black text-school-700">{h.year}</p>
                      <p className="mt-1 text-slate-600">{h.text}</p>
                    </Reveal>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </section>

        {/* ── Misión y Visión ── */}
        <section className="px-4 pb-24">
          <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
            {[
              { k: t.missionLabel, segs: t.mission, img: IMG.preesClase },
              { k: t.visionLabel, segs: t.vision, img: IMG.primSalon },
            ].map((b, i) => (
              <Reveal key={b.k} delay={i * 150} className="group relative overflow-hidden rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-school-900/5 md:p-10">
                <img
                  src={wix(b.img, 600, 600)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute -right-10 -top-10 h-40 w-40 rounded-full object-cover opacity-90 ring-8 ring-[#f6f7fc] transition duration-700 group-hover:scale-110"
                />
                <p className="text-sm font-extrabold uppercase tracking-[0.25em] text-[#b5a98f]">{b.k}</p>
                <p className="relative mt-14 text-2xl leading-snug text-slate-600 md:text-[1.7rem]">
                  <Highlighted segs={b.segs} />
                </p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Valores ── */}
        <section id="valores" className="scroll-mt-20 bg-white px-4 py-24">
          <div className="mx-auto max-w-6xl">
            <SectionTitle kicker={t.valuesKicker} title={t.valuesTitle} />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
              {t.values.map((v, i) => (
                <Reveal
                  key={v.name}
                  delay={i * 110}
                  className={`group relative flex aspect-square flex-col justify-end overflow-hidden rounded-[1.75rem] p-5 text-white shadow-lg transition duration-500 hover:-translate-y-2 hover:rotate-[-1deg] ${
                    i === 4 ? 'col-span-2 aspect-[2/1] md:col-span-1 md:aspect-square' : ''
                  }`}
                >
                  <div className="absolute inset-0" style={{ background: valueColors[i] }} />
                  <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/15 transition duration-700 group-hover:scale-150" />
                  <div className="absolute right-6 top-14 h-10 w-10 rounded-full bg-white/10 transition duration-700 group-hover:-translate-x-6" />
                  <span className="relative text-5xl font-black leading-none text-white/30">{String(i + 1).padStart(2, '0')}</span>
                  <p className="relative mt-3 text-xl font-black leading-tight">{v.name}</p>
                  <p className="relative text-sm font-bold italic text-white/75">{v.sub}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Ejes articuladores ── */}
        <section className="px-4 py-24">
          <div className="mx-auto max-w-6xl">
            <SectionTitle kicker={t.ejesKicker} title={t.ejesTitle} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {t.ejes.map((e, i) => (
                <Reveal key={e.title} delay={i * 110} className="group rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-school-900/5 transition duration-500 hover:-translate-y-1.5 hover:shadow-xl">
                  <div className="mb-5 h-1.5 w-12 rounded-full transition-all duration-500 group-hover:w-24" style={{ background: ejeColors[i] }} />
                  <h3 className="text-xl font-black" style={{ color: ejeColors[i] }}>
                    {e.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-slate-600">{e.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Galería ── */}
        <section className="px-4 pb-24">
          <div className="mx-auto max-w-6xl">
            <SectionTitle kicker={t.galleryKicker} title={t.galleryTitle} />
            <div className="columns-2 gap-4 md:columns-4">
              {galleryFiles.map((file, i) => (
                <Reveal key={file} delay={(i % 4) * 90} className="group relative mb-4 break-inside-avoid overflow-hidden rounded-3xl shadow-sm">
                  <img
                    src={galleryImg(file, i)}
                    alt={t.galleryCaptions[i]}
                    loading="lazy"
                    className="w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-school-900/80 to-transparent p-4 pt-10 text-sm font-extrabold text-white opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    {t.galleryCaptions[i]}
                  </span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Revistas ── */}
        <section id="revistas" className="sm-stage scroll-mt-16 px-4 py-20 text-white">
          <div className="mx-auto max-w-6xl">
            <SectionTitle kicker={t.magKicker} title={t.magTitle} light />

            <Reveal className="mb-10 flex flex-col items-center gap-4">
              <span id="revistas-selector" className="block scroll-mt-24" aria-hidden="true" />
              <div role="tablist" aria-label={t.magChoose} className="relative grid grid-cols-2 rounded-full bg-white/10 p-1.5 ring-1 ring-white/15 backdrop-blur">
                <span
                  aria-hidden="true"
                  className="absolute bottom-1.5 left-1.5 top-1.5 w-[calc(50%-0.375rem)] rounded-full bg-white shadow-lg transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
                  style={{ transform: level === 'primaria' ? 'translateX(100%)' : 'none' }}
                />
                {(['preescolar', 'primaria'] as Level[]).map((l) => (
                  <button
                    key={l}
                    role="tab"
                    aria-selected={level === l}
                    onClick={() => setLevel(l)}
                    className={`relative z-10 min-w-36 rounded-full px-6 py-2.5 text-base font-black transition-colors duration-300 sm:min-w-44 ${
                      level === l ? 'text-school-900' : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {t.levels[l]}
                  </button>
                ))}
              </div>
              <button onClick={() => setSound((s) => !s)} aria-pressed={sound} className="text-xs font-bold text-white/60 transition hover:text-white">
                {sound ? t.soundOn : t.soundOff}
              </button>
            </Reveal>

            <div key={level} className="sm-swap">
              <EmbeddedMagazine pages={magazines[lang][level]} sound={sound} lang={lang} />
            </div>
          </div>
        </section>

        {/* ── Admisión ── */}
        <section className="px-4 py-24">
          <div className="mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-white shadow-sm ring-1 ring-school-900/5">
            <div className="grid md:grid-cols-[1fr_1.1fr]">
              <img src={wix(IMG.primTeatro, 900, 900)} alt={t.admPhotoAlt} loading="lazy" decoding="async"className="h-64 w-full object-cover md:h-full" />
              <div className="p-8 md:p-12">
                <Reveal as="p" className="text-sm font-extrabold uppercase tracking-[0.25em] text-school-700">{t.admKicker}</Reveal>
                <Reveal delay={100} as="h2" className="mt-2 text-4xl font-black tracking-tight text-school-900">{t.admTitle}</Reveal>
                <ol className="mt-8 space-y-4">
                  {t.admission.map((s, i) => (
                    <Reveal as="li" key={s} delay={180 + i * 90} className="flex gap-4">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-school-gold/20 font-black text-[#2f7d1f]">{i + 1}</span>
                      <p className="pt-1.5 text-slate-600">{s}</p>
                    </Reveal>
                  ))}
                </ol>
                <Reveal delay={560} className="mt-8">
                  <a
                    href={waLink(t.wa.admission)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 rounded-full bg-[#25D366] px-7 py-4 text-lg font-black text-white shadow-[0_12px_30px_-10px_rgb(37_211_102/0.8)] transition hover:-translate-y-0.5"
                  >
                    <WhatsAppIcon className="h-6 w-6" />
                    {t.waCta}
                  </a>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ── Contacto ── */}
        <footer id="contacto" className="scroll-mt-20 bg-school-900 px-4 pb-28 pt-16 text-white/80">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-4">
            <div className="md:col-span-1">
              <div className="inline-block rounded-2xl bg-white p-3">
                <img src={LOGO} alt="Colegio La Paz" className="h-10 w-auto" />
              </div>
              <p className="mt-4 text-sm">{t.tagline}.</p>
            </div>
            {CONTACT.planteles.map((p) => (
              <div key={p.key}>
                <p className="font-black text-white">{t.levels[p.key]}</p>
                <p className="mt-2 text-sm">{p.address}</p>
                <a href={`tel:${p.tel}`} className="mt-1 block text-sm hover:text-white">
                  {t.tel} {p.phone}
                </a>
              </div>
            ))}
            <div>
              <p className="font-black text-white">{t.write}</p>
              <a href={`mailto:${CONTACT.email}`} className="mt-2 block text-sm hover:text-white">{CONTACT.email}</a>
              <a href={waLink(t.wa.info)} target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm hover:text-white">
                WhatsApp {CONTACT.whatsappLabel}
              </a>
              <div className="mt-4 flex flex-wrap gap-2">
                {CONTACT.social.map((s) => (
                  <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold transition hover:bg-white/20">
                    {s.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="mx-auto mt-12 flex max-w-6xl flex-wrap justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50">
            <span>{t.rights}</span>
            <a href={CONTACT.privacy} target="_blank" rel="noopener noreferrer" className="hover:text-white">{t.privacy}</a>
          </div>
        </footer>
      </div>

      {/* Botón flotante de WhatsApp */}
      <a
        href={waLink(t.wa.info)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.waCta}
        className="sm-wa fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-6px_rgb(37_211_102/0.7)] transition hover:scale-110"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </main>
  )
}
