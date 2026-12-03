import { useEffect, useRef, useState } from 'react'
import { LOGO } from '../../data/revistas'
import { HEIGHT_MESSAGE } from '../booklet/BookletPage'

/**
 * /lapaz — página de prueba que imita una página del sitio del colegio (www.lapaz.edu.mx/nosotros):
 * mismo header y, debajo, la revista (/booklet) dentro de un iframe.
 *
 * Sirve para probar el iframe tal como se usará en el sitio real:
 * - Los parámetros ?nivel= y ?lang= de ESTA página se pasan al iframe (misma lógica que el código del README).
 *   Ej.: /lapaz?nivel=primaria   /lapaz?nivel=primaria&lang=en
 * - El iframe ajusta su alto con el mensaje que manda /booklet.
 */

const SITE = 'https://www.lapaz.edu.mx'
const MENU = [
  { label: 'Principal', href: SITE },
  { label: 'Preescolar', href: `${SITE}/preescolar` },
  { label: 'Primaria', href: `${SITE}/primaria` },
  { label: 'Alumnos', href: `${SITE}/alumnos` },
  { label: 'Nosotros', href: `${SITE}/nosotros` },
  { label: 'Contacto', href: `${SITE}/contacto` },
]
/** Botón resaltado del menú (en la página original es "Nosotros"). */
const ACTIVE = 'Nosotros'
const WHATSAPP = 'https://api.whatsapp.com/send/?phone=523318317000'
const SOCIAL = [
  { name: 'Instagram', href: 'https://www.instagram.com/colegiolapaz.gdl/', icon: <InstagramGlyph /> },
  { name: 'Facebook', href: 'https://www.facebook.com/colegiolapaz.guadalajara', icon: <FacebookGlyph /> },
  { name: 'YouTube', href: 'https://www.youtube.com/channel/UCflSHyrQZuIk2BQtMAUt79g', icon: <YouTubeGlyph /> },
]

type Lang = 'es' | 'en'

/**
 * Dirección del iframe a partir de la dirección de esta página: copia solo ?nivel= y ?lang=.
 * Es la misma lógica del código para pegar en el sitio del colegio (README → "Incrustar las revistas").
 */
function bookletSrc(search: string) {
  const desde = new URLSearchParams(search)
  const hacia = new URLSearchParams()
  for (const k of ['nivel', 'lang']) {
    const v = desde.get(k)
    if (v) hacia.set(k, v)
  }
  const q = hacia.toString()
  return `/booklet${q ? `?${q}` : ''}`
}

export default function LapazPage() {
  const [search, setSearch] = useState(window.location.search)
  const lang: Lang = new URLSearchParams(search).get('lang') === 'en' ? 'en' : 'es'
  const iframe = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    document.title = 'Nosotros | Colegio La Paz'
    document.documentElement.lang = lang
  }, [lang])

  // Alto automático del iframe (mensaje de /booklet).
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return
      if (e.data?.type === HEIGHT_MESSAGE && iframe.current) iframe.current.style.height = `${e.data.height}px`
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // El selector ES/EN del header cambia ?lang= en la dirección; el iframe se recarga con el nuevo parámetro.
  const setLang = (l: Lang) => {
    const p = new URLSearchParams(window.location.search)
    if (l === 'es') p.delete('lang')
    else p.set('lang', l)
    const q = p.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${q ? `?${q}` : ''}`)
    setSearch(window.location.search)
  }

  return (
    <div className="min-h-dvh bg-white text-[#40445f]">
      <LapazHeader lang={lang} setLang={setLang} />

      <main className="mx-auto w-full max-w-[980px] px-2 pb-16 pt-6">
        <iframe
          ref={iframe}
          src={bookletSrc(search)}
          title="Revistas Colegio La Paz"
          loading="lazy"
          className="block w-full border-0"
          style={{ height: 760 }}
        />
      </main>
    </div>
  )
}

/* ───────────── Header (réplica del de www.lapaz.edu.mx) ───────────── */

function LapazHeader({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <header className="bg-white">
      <div className="relative mx-auto max-w-[980px] px-3 pt-6 xl:px-0">
        {/* Fila 1: logo · Síguenos + redes · WhatsApp Informes · idioma */}
        <div className="flex items-center gap-4">
          <a href={SITE} className="shrink-0" aria-label="Colegio La Paz">
            <img src={LOGO} alt="Colegio La Paz" className="h-12 w-auto md:h-[68px]" />
          </a>

          <div className="ml-auto flex items-center gap-2 md:ml-[90px]">
            <span className="hidden text-[22px] lg:inline">Síguenos</span>
            <div className="hidden items-center gap-[9px] sm:flex lg:ml-5">
              {SOCIAL.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="grid h-10 w-10 place-items-center rounded-full bg-black text-white transition hover:opacity-80"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[22px] underline decoration-1 underline-offset-[3px] hover:opacity-80 md:ml-12"
          >
            <WhatsAppOutline />
            <span className="hidden sm:inline">Informes</span>
          </a>

          <LangDropdown lang={lang} setLang={setLang} />
        </div>

        {/* Fila 2: menú de botones + "Trabaja con nosotros" */}
        <nav className="mt-1 flex items-end gap-[9px] overflow-x-auto pb-3 md:pl-[158px] [scrollbar-width:none]">
          {MENU.map((m) => (
            <a key={m.label} href={m.href} className={`lp-menu-btn ${m.label === ACTIVE ? 'is-active' : ''}`}>
              {m.label}
            </a>
          ))}
          <a href={`${SITE}/services-5`} className="lp-work-btn ml-[2px] shrink-0">
            <Briefcase />
            <span>&nbsp;Trabaja con nosotros</span>
          </a>
        </nav>
      </div>
    </header>
  )
}

function LangDropdown({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [open])

  return (
    <div ref={ref} className="relative ml-auto shrink-0 xl:absolute xl:-right-[100px] xl:top-[38px] xl:ml-0">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-[42px] w-[86px] items-center justify-between rounded-md bg-[#ff4040] pl-[14px] pr-3 font-sans text-[15px] text-white shadow-[0_2px_6px_rgb(0_0_0/0.25)]"
      >
        {lang.toUpperCase()}
        <svg viewBox="0 0 12 8" className={`h-2 w-3 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true">
          <path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
      {open && (
        <ul role="listbox" className="absolute right-0 top-full z-20 mt-1 w-[86px] overflow-hidden rounded-md bg-white font-sans text-[15px] shadow-[0_2px_8px_rgb(0_0_0/0.2)]">
          {(['es', 'en'] as Lang[]).map((l) => (
            <li key={l}>
              <button
                role="option"
                aria-selected={lang === l}
                onClick={() => {
                  setLang(l)
                  setOpen(false)
                }}
                className={`w-full px-[14px] py-2 text-left ${lang === l ? 'bg-[#ff4040] text-white' : 'text-[#40445f] hover:bg-[#ffecec]'}`}
              >
                {l.toUpperCase()}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ───────────── Íconos ───────────── */

function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function FacebookGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="currentColor" aria-hidden="true">
      <path d="M13.6 22v-8.2h2.8l.4-3.3h-3.2V8.4c0-.9.3-1.6 1.6-1.6H17V3.9a23 23 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3v2.4H7.5v3.3h2.8V22h3.3Z" />
    </svg>
  )
}

function YouTubeGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" aria-hidden="true">
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="currentColor" />
      <path d="M10 9v6l5.2-3L10 9Z" fill="#000" />
    </svg>
  )
}

/** Ícono de WhatsApp en contorno verde, como el del sitio. */
function WhatsAppOutline() {
  return (
    <svg viewBox="0 0 32 32" className="h-11 w-11" aria-hidden="true">
      <path
        d="M16 3.5A12.4 12.4 0 0 0 5.3 22.2L3.6 28.4l6.4-1.7A12.4 12.4 0 1 0 16 3.5Z"
        fill="none"
        stroke="#3f9238"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M12 9.6c-.3-.6-.6-.6-.9-.6h-.8c-.3 0-.7.1-1 .5-.4.4-1.4 1.3-1.4 3.2s1.4 3.7 1.6 4c.2.2 2.7 4.3 6.7 5.9 3.3 1.3 4 1 4.7 1 .7-.1 2.4-1 2.7-1.9.3-1 .3-1.8.2-1.9l-.7-.4-2.4-1.2c-.3-.1-.6-.2-.8.2l-1.1 1.4c-.2.2-.4.3-.8.1a9.5 9.5 0 0 1-4.7-4.1c-.4-.6.4-.6 1-1.9.1-.2 0-.4 0-.6l-1.1-2.7Z"
        fill="#3f9238"
      />
    </svg>
  )
}

/** Maletín café sobre el botón "Trabaja con nosotros". */
function Briefcase() {
  return (
    <svg viewBox="0 0 36 28" className="lp-work-icon" aria-hidden="true">
      <rect x="12" y="1.5" width="12" height="6" rx="2" fill="none" stroke="#5a3b22" strokeWidth="2.4" />
      <rect x="1.5" y="6" width="33" height="20.5" rx="3" fill="#a5683a" stroke="#5a3b22" strokeWidth="1.5" />
      <path d="M1.5 14h33" stroke="#5a3b22" strokeWidth="1.5" />
      <rect x="15" y="11.5" width="6" height="5" rx="1" fill="#e2b04a" stroke="#5a3b22" strokeWidth="1" />
    </svg>
  )
}
