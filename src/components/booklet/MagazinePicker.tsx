import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { magazines } from '../../data/revistas'
import type { Lang, Level } from '../../data/revistas'
import EmbeddedMagazine from './EmbeddedMagazine'

const TEXT = {
  es: {
    choose: 'Elegir revista',
    levels: { preescolar: 'Preescolar', primaria: 'Primaria' },
    soundOn: '🔊 Sonido de páginas activado',
    soundOff: '🔈 Sonido de páginas desactivado',
  },
  en: {
    choose: 'Choose a magazine',
    levels: { preescolar: 'Preschool', primaria: 'Elementary' },
    soundOn: '🔊 Page sound on',
    soundOff: '🔈 Page sound off',
  },
}

/** Aparición suave (sube, se enfoca y aparece) cuando el elemento entra en pantalla. */
function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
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
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`sm-reveal ${className}`}>
      {children}
    </div>
  )
}

/** Selector Preescolar / Primaria + botón de sonido + la revista del nivel elegido. */
export default function MagazinePicker({
  lang,
  level,
  setLevel,
  reserve,
  heightFrom,
}: {
  lang: Lang
  level: Level
  setLevel: (l: Level) => void
  /** Alto (px) que ocupan la pill, los controles y los márgenes: la revista se ajusta al resto. */
  reserve: number
  heightFrom: 'window' | 'screen'
}) {
  const [sound, setSound] = useState(true)
  const t = TEXT[lang]
  return (
    <>
      <Reveal className="mb-5 flex flex-col items-center gap-2">
        <div role="tablist" aria-label={t.choose} className="relative grid grid-cols-2 rounded-full bg-school-900/[0.05] p-1.5 ring-1 ring-school-900/10">
          <span
            aria-hidden="true"
            className="absolute bottom-1.5 left-1.5 top-1.5 w-[calc(50%-0.375rem)] rounded-full bg-school-900 shadow-lg transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
            style={{ transform: level === 'primaria' ? 'translateX(100%)' : 'none' }}
          />
          {(['preescolar', 'primaria'] as Level[]).map((l) => (
            <button
              key={l}
              role="tab"
              aria-selected={level === l}
              onClick={() => setLevel(l)}
              className={`relative z-10 min-w-36 rounded-full px-6 py-2.5 text-base font-black transition-colors duration-300 sm:min-w-44 ${
                level === l ? 'text-white' : 'text-school-900/60 hover:text-school-900'
              }`}
            >
              {t.levels[l]}
            </button>
          ))}
        </div>
        <button
          onClick={() => setSound((s) => !s)}
          aria-pressed={sound}
          className="text-xs font-bold text-slate-500 transition hover:text-school-900"
        >
          {sound ? t.soundOn : t.soundOff}
        </button>
      </Reveal>

      <div key={level} className="sm-swap">
        <EmbeddedMagazine pages={magazines[lang][level]} sound={sound} lang={lang} reserve={reserve} heightFrom={heightFrom} />
      </div>
    </>
  )
}
