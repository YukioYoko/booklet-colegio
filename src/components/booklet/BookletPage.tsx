import { useEffect, useState } from 'react'
import { landing } from '../../data/semimaga'
import { MagazinePicker, SiteHeader, useLang } from './shared'
import type { Level } from './shared'

const TITLE = { es: 'Colegio La Paz · Revistas', en: 'Colegio La Paz · Magazines' }
const STAGE_BG = '#0d0f52'

/**
 * /booklet: solo la barra superior de /semimaga y las revistas con su selector Preescolar / Primaria.
 * Los enlaces del menú llevan a las secciones de la landing completa (/semimaga).
 */
export default function BookletPage() {
  const [lang, setLang] = useLang(TITLE)
  const [level, setLevel] = useState<Level>(() =>
    new URLSearchParams(window.location.search).get('nivel') === 'primaria' ? 'primaria' : 'preescolar',
  )
  const t = landing[lang]

  // Fondo del body igual al escenario, para que el rebote del scroll en celular no muestre blanco.
  useEffect(() => {
    document.body.style.background = STAGE_BG
    return () => {
      document.body.style.background = ''
    }
  }, [])

  const nav = [
    { href: '/semimaga#nosotros', label: t.nav.about },
    { href: '/semimaga#valores', label: t.nav.values },
    { href: '#revistas-selector', label: t.nav.magazines },
    { href: '/semimaga#contacto', label: t.nav.contact },
  ]

  return (
    <main className="lapaz sm-stage flex min-h-dvh flex-col overflow-x-clip font-sans text-white antialiased">
      <SiteHeader t={t} lang={lang} setLang={setLang} solid homeHref="/semimaga" nav={nav} />

      <div key={lang} className="sm-lang mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 pb-8 pt-24 md:pt-28">
        {/* reserve ≈ margen superior (112) + pill y sonido (135) + controles (65) + margen inferior (32) */}
        <MagazinePicker t={t} lang={lang} level={level} setLevel={setLevel} reserve={350} />
      </div>
    </main>
  )
}
