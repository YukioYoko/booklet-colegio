import { useEffect, useRef, useState } from 'react'
import type { MagPage } from '../../data/magazine'
import MagBook from './MagBook'
import type { Mode } from './MagBook'

const PAGE_RATIO = 3 / 4 // ancho / alto de una hoja (tamaño carta, vertical)
const CHROME = 170 // alto reservado para barra superior + controles

function useViewport() {
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return vp
}

export default function Magazine({ pages }: { pages: MagPage[] }) {
  const { w, h } = useViewport()
  // Doble página solo si la pantalla es ancha y horizontal; si no, una página (celular / tablet vertical).
  const mode: Mode = w >= 860 && w / h >= 1.1 ? 'spread' : 'single'
  const W = Math.floor(
    mode === 'spread' ? Math.min((w - 80) / 2, (h - CHROME) * PAGE_RATIO) : Math.min(w - 32, (h - CHROME + 10) * PAGE_RATIO),
  )
  const H = Math.round(W / PAGE_RATIO)

  // ?p=7 abre la revista directamente en esa página (útil para compartir una sección).
  const page = useRef(Math.max(0, Number(new URLSearchParams(window.location.search).get('p')) || 0))
  const [sound, setSound] = useState(() => {
    try {
      return localStorage.getItem('mag-sound') !== 'off'
    } catch {
      return true
    }
  })
  const toggleSound = () =>
    setSound((s) => {
      try {
        localStorage.setItem('mag-sound', s ? 'off' : 'on')
      } catch {
        /* sin almacenamiento */
      }
      return !s
    })

  const [fs, setFs] = useState(false)
  useEffect(() => {
    const on = () => setFs(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  const toggleFs = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen?.().catch(() => undefined)
  }

  return (
    <main className="mag-desk flex h-dvh flex-col overflow-hidden font-sans text-paper">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-4">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-xl font-black tracking-tight">LA PAZ</span>
          <span className="hidden text-xs uppercase tracking-[0.25em] text-paper/50 sm:inline">Revista 2026–2027</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <a href="/interactive" className="hidden rounded-full px-3 py-1.5 text-paper/60 hover:text-paper sm:block">Interactiva</a>
          <a href="/" className="hidden rounded-full px-3 py-1.5 text-paper/60 hover:text-paper sm:block">Clásica</a>
          <button
            onClick={toggleSound}
            aria-label={sound ? 'Silenciar sonido de páginas' : 'Activar sonido de páginas'}
            aria-pressed={sound}
            className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-white/20"
          >
            {sound ? '🔊' : '🔈'}
          </button>
          {document.fullscreenEnabled && (
            <button
              onClick={toggleFs}
              aria-label={fs ? 'Salir de pantalla completa' : 'Pantalla completa'}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-white/20"
            >
              {fs ? '⤡' : '⤢'}
            </button>
          )}
        </div>
      </header>

      <div className="flex min-h-0 flex-1 items-center justify-center pb-4">
        <MagBook
          key={mode}
          pages={pages}
          mode={mode}
          W={W}
          H={H}
          startPage={page.current}
          onPageChange={(p) => (page.current = p)}
          sound={sound}
        />
      </div>
    </main>
  )
}
