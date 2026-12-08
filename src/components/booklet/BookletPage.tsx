import { useEffect, useRef, useState } from 'react'
import type { Lang, Level } from '../../data/revistas'
import MagazinePicker from './MagazinePicker'

/** Mensaje que recibe la página que contiene el iframe para ajustar su alto. */
export const HEIGHT_MESSAGE = 'clp-booklet:height'

const IN_IFRAME = window.parent !== window
const TITLE: Record<Lang, string> = { es: 'Colegio La Paz · Revistas', en: 'Colegio La Paz · Magazines' }

/**
 * /booklet: las revistas de Preescolar y Primaria con su selector, pensadas para incrustarse con un iframe
 * en una página de fondo blanco (ver README → "Incrustar las revistas").
 * - Fondo transparente: se ve el fondo de la página que lo contiene.
 * - La revista se ajusta al espacio disponible y avisa su alto a la página padre (postMessage)
 *   para que el iframe crezca o se encoja solo.
 * - Idioma con `?lang=en` y nivel con `?nivel=primaria`.
 * - `?alto=fijo`: para un iframe de alto fijo (p. ej. el elemento HTML de Wix, que no puede crecer solo):
 *   la revista se ajusta al alto del iframe en vez de al de la pantalla.
 */
export default function BookletPage() {
  const params = new URLSearchParams(window.location.search)
  const lang: Lang = params.get('lang') === 'en' ? 'en' : 'es'
  const fixedHeight = params.get('alto') === 'fijo'
  const [level, setLevel] = useState<Level>(params.get('nivel') === 'primaria' ? 'primaria' : 'preescolar')
  const content = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = TITLE[lang]
  }, [lang])

  // Fondo transparente; colorScheme 'light' evita que el navegador le ponga un fondo opaco al iframe en modo oscuro.
  useEffect(() => {
    document.documentElement.style.colorScheme = 'light'
  }, [])

  // Avisa a la página padre el alto del contenido cada vez que cambia.
  useEffect(() => {
    const el = content.current
    if (!el || !IN_IFRAME) return
    let last = 0
    const ro = new ResizeObserver(() => {
      const height = Math.ceil(el.getBoundingClientRect().height)
      if (height === last) return
      last = height
      window.parent.postMessage({ type: HEIGHT_MESSAGE, height }, '*')
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <main className="flex min-h-dvh flex-col justify-center overflow-x-clip text-slate-700 antialiased">
      <div ref={content} className="mx-auto w-full max-w-6xl px-3 py-4">
        {/* reserve ≈ pill y sonido (100) + controles (65) + márgenes (40) */}
        <MagazinePicker lang={lang} level={level} setLevel={setLevel} reserve={210} heightFrom={IN_IFRAME && !fixedHeight ? 'screen' : 'window'} />
      </div>
    </main>
  )
}
