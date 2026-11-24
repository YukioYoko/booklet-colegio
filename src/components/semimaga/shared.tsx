import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ElementType, ReactNode } from 'react'
import { LOGO, magazines, waLink } from '../../data/semimaga'
import type { Landing, Lang } from '../../data/semimaga'
import { WhatsAppIcon } from '../magazine/MagazinePages'
import EmbeddedMagazine from './EmbeddedMagazine'

/* Piezas que comparten /semimaga (landing completa) y /booklet (solo header + revista). */

/* ───────────── Aparición suave al hacer scroll ───────────── */
export function Reveal({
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

/** Idioma actual + setter que lo recuerda; también actualiza `<html lang>` y el título de la pestaña. */
export function useLang(title: Record<Lang, string>) {
  const [lang, setLangState] = useState<Lang>(initialLang)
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
    document.title = title[lang]
  }, [lang, title])
  return [lang, setLang] as const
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

/* ───────────── Barra superior ───────────── */
export function SiteHeader({
  t,
  lang,
  setLang,
  solid,
  homeHref,
  nav,
}: {
  t: Landing
  lang: Lang
  setLang: (l: Lang) => void
  /** Fondo blanco translúcido (si es false, transparente hasta que se hace scroll). */
  solid: boolean
  homeHref: string
  nav: { href: string; label: string }[]
}) {
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solid ? 'bg-white/80 shadow-[0_8px_30px_rgb(20_23_155/0.08)] backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 md:h-20">
        <a href={homeHref} aria-label="Colegio La Paz" className="shrink-0">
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
  )
}

/* ───────────── Selector Preescolar / Primaria + revista ───────────── */
export type Level = 'preescolar' | 'primaria'

export function MagazinePicker({
  t,
  lang,
  level,
  setLevel,
  reserve,
}: {
  t: Landing
  lang: Lang
  level: Level
  setLevel: (l: Level) => void
  /** Alto (px) que ocupan header, pill y controles: la revista se ajusta al resto de la pantalla. */
  reserve?: number
}) {
  const [sound, setSound] = useState(true)
  return (
    <>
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
        <EmbeddedMagazine pages={magazines[lang][level]} sound={sound} lang={lang} reserve={reserve} />
      </div>
    </>
  )
}
