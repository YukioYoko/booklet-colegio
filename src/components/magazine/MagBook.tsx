import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as RPointerEvent } from 'react'
import { magLabel } from '../../data/magazine'
import type { MagPage } from '../../data/magazine'
import { BlankPage, MagazinePageView } from './MagazinePages'
import { playFlip } from './flipSound'

export type Mode = 'spread' | 'single'

type Props = {
  pages: MagPage[]
  mode: Mode
  /** Ancho y alto de UNA página, en px. */
  W: number
  H: number
  /** Página con la que abre (0 = portada). */
  startPage?: number
  onPageChange?: (page: number) => void
  sound: boolean
  /** false cuando la revista está fuera de pantalla (p. ej. dentro de una landing): no escucha el teclado ni hace la "probadita". */
  visible?: boolean
  /** Idioma de los controles de la revista. */
  lang?: 'es' | 'en'
}

/** Colores de los controles (pensados para fondo blanco: la revista vive en un iframe sobre la página del colegio). */
const c = {
  bar: 'text-school-900',
  prev: 'bg-school-900/[0.06] ring-1 ring-school-900/10 hover:bg-school-900/10',
  label: 'text-slate-500',
  hint: 'text-[#2f7d1f]',
}

const UI = {
  es: {
    cover: 'Portada', back: 'Contraportada', pages: 'Págs.', of: 'de', goTo: 'Ir a:', magazine: 'revista',
    prev: 'Página anterior', next: 'Página siguiente', browse: 'Hojear revista',
    hintHover: 'Arrastra la hoja, toca la esquina o usa ← →', hintTouch: 'Desliza la hoja con el dedo para pasarla',
  },
  en: {
    cover: 'Cover', back: 'Back cover', pages: 'Pages', of: 'of', goTo: 'Go to:', magazine: 'magazine',
    prev: 'Previous page', next: 'Next page', browse: 'Browse magazine',
    hintHover: 'Drag the page, tap the corner or use ← →', hintTouch: 'Swipe the page to turn it',
  },
}

type Anim = { raf?: number }
type Drag = {
  id: number
  x0: number
  y0: number
  rect: DOMRect
  started: boolean
  leaf: number
  dir: 1 | -1
  scale: number
  hist: { x: number; t: number }[]
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const easeOut = (k: number) => 1 - (1 - k) ** 3
const easeInOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2)
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

/**
 * Libro con hojas que se voltean en 3D.
 * - "spread": doble página (computadora). Cada hoja tiene frente (página derecha) y reverso (página izquierda).
 * - "single": una página (celular). Cada hoja muestra una página y gira hacia la izquierda.
 * Los ángulos se manejan fuera de React (directo en el DOM) para que el arrastre vaya a 60 fps.
 */
export default function MagBook({ pages, mode, W, H, startPage = 0, onPageChange, sound, visible = true, lang = 'es' }: Props) {
  const t = UI[lang]
  const spread = mode === 'spread'

  const leaves = useMemo(
    () =>
      spread
        ? Array.from({ length: Math.ceil(pages.length / 2) }, (_, j) => ({
            front: 2 * j,
            back: 2 * j + 1 < pages.length ? 2 * j + 1 : null,
          }))
        : pages.map((_, j) => ({ front: j, back: null as number | null })),
    [pages, spread],
  )
  const N = leaves.length
  const maxF = spread ? N : N - 1
  const toFlipped = useCallback((p: number) => clamp(spread ? Math.ceil(p / 2) : p, 0, maxF), [spread, maxF])
  const pageOf = useCallback((f: number) => (spread ? Math.max(0, 2 * f - 1) : f), [spread])

  const initial = toFlipped(startPage)
  const [flipped, setFlippedState] = useState(initial)
  const [hint, setHint] = useState(true)
  const flippedRef = useRef(initial)
  const angles = useRef<number[]>(Array.from({ length: N }, (_, i) => (i < initial ? -180 : 0)))
  const active = useRef(new Map<number, Anim>())
  const timers = useRef(new Map<number, number>())
  const els = useRef<(HTMLDivElement | null)[]>([])
  const surface = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  const interacted = useRef(false)
  const soundRef = useRef(sound)
  soundRef.current = sound
  const onPageRef = useRef(onPageChange)
  onPageRef.current = onPageChange

  const setFlipped = useCallback(
    (f: number) => {
      flippedRef.current = f
      setFlippedState(f)
      onPageRef.current?.(pageOf(f))
      setHint(false)
    },
    [pageOf],
  )

  /* ── Pinta ángulos, orden (z-index) y visibilidad de todas las hojas ── */
  const paintAll = useCallback(() => {
    const act = active.current
    const unturned: number[] = []
    const turned: number[] = []
    for (let i = 0; i < N; i++) {
      if (act.has(i)) continue
      ;(angles.current[i] > -90 ? unturned : turned).push(i)
    }
    // Solo se dibujan las 2 hojas de arriba de cada lado (más las que están en movimiento).
    const visible = new Set([...unturned.slice(0, 2), ...turned.slice(-2)])
    for (let i = 0; i < N; i++) {
      const el = els.current[i]
      if (!el) continue
      const a = angles.current[i]
      const moving = act.has(i)
      el.style.setProperty('--a', a.toFixed(2))
      el.style.zIndex = String((a > -90 ? N - i : i + 1) + (moving ? 2 * N : 0))
      const show = moving || (visible.has(i) && (spread || a > -90))
      el.style.visibility = show ? 'visible' : 'hidden'
    }
  }, [N, spread])

  useLayoutEffect(() => paintAll(), [paintAll])

  /* ── Animación de una hoja hacia un ángulo ── */
  const animate = useCallback(
    (
      i: number,
      to: number,
      opts: { delay?: number; duration?: number; sound?: boolean; ease?: (k: number) => number } = {},
    ) => {
      const prev = active.current.get(i)
      if (prev?.raf) cancelAnimationFrame(prev.raf)
      const t = timers.current.get(i)
      if (t) clearTimeout(t)
      timers.current.delete(i)

      const run = () => {
        timers.current.delete(i)
        const entry: Anim = {}
        active.current.set(i, entry)
        const from = angles.current[i]
        const duration = reducedMotion() ? 1 : (opts.duration ?? Math.max(220, (820 * Math.abs(to - from)) / 180))
        const ease = opts.ease ?? easeInOut
        if (opts.sound && soundRef.current) playFlip()
        const t0 = performance.now()
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / duration)
          angles.current[i] = from + (to - from) * ease(k)
          if (k < 1) {
            entry.raf = requestAnimationFrame(step)
          } else if (active.current.get(i) === entry) {
            active.current.delete(i)
          }
          paintAll()
        }
        entry.raf = requestAnimationFrame(step)
        paintAll()
      }
      if (opts.delay) timers.current.set(i, window.setTimeout(run, opts.delay))
      else run()
    },
    [paintAll],
  )

  useEffect(
    () => () => {
      active.current.forEach((a) => a.raf && cancelAnimationFrame(a.raf))
      timers.current.forEach((t) => clearTimeout(t))
    },
    [],
  )

  /* ── Navegación ── */
  const next = useCallback(() => {
    const f = flippedRef.current
    if (f >= maxF) return
    setFlipped(f + 1)
    animate(f, -180, { sound: true })
  }, [maxF, setFlipped, animate])

  const prev = useCallback(() => {
    const f = flippedRef.current
    if (f <= 0) return
    setFlipped(f - 1)
    animate(f - 1, 0, { sound: true })
  }, [setFlipped, animate])

  /** Salta a otra parte hojeando rápido, como cuando buscas una página en una revista. */
  const goTo = useCallback(
    (target: number) => {
      target = clamp(target, 0, maxF)
      const f = flippedRef.current
      if (target === f) return
      setFlipped(target)
      const steps = Math.abs(target - f)
      const gap = Math.max(45, Math.min(110, 700 / steps))
      if (target > f) {
        for (let k = f; k < target; k++)
          animate(k, -180, { delay: (k - f) * gap, duration: 620, sound: (k - f) % 2 === 0 })
      } else {
        for (let k = f - 1; k >= target; k--)
          animate(k, 0, { delay: (f - 1 - k) * gap, duration: 620, sound: (f - 1 - k) % 2 === 0 })
      }
    },
    [maxF, setFlipped, animate],
  )

  /* ── Teclado ── */
  useEffect(() => {
    if (!visible) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return
      interacted.current = true
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        prev()
      } else if (e.key === 'Home') goTo(0)
      else if (e.key === 'End') goTo(maxF)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, goTo, maxF, visible])

  /* ── "Probadita": la hoja se levanta sola un poco para invitar a pasarla (la primera vez que se ve) ── */
  const teased = useRef(false)
  useEffect(() => {
    if (!visible || teased.current || reducedMotion()) return
    teased.current = true
    const f = flippedRef.current
    if (f >= maxF) return
    const t1 = window.setTimeout(() => {
      if (interacted.current || flippedRef.current !== f) return
      animate(f, -32, { duration: 650 })
      const t2 = window.setTimeout(() => {
        if (interacted.current || flippedRef.current !== f) return
        animate(f, 0, { duration: 550, ease: easeOut })
      }, 700)
      timers.current.set(-1, t2)
    }, 1100)
    return () => {
      clearTimeout(t1)
      teased.current = false // StrictMode monta dos veces: permite reintentar
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible])

  /* ── Arrastre con dedo o mouse ── */
  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    interacted.current = true
    if ((e.target as HTMLElement).closest('[data-no-flip]')) return
    drag.current = {
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      rect: surface.current!.getBoundingClientRect(),
      started: false,
      leaf: -1,
      dir: 1,
      scale: 1,
      hist: [{ x: e.clientX, t: e.timeStamp }],
    }
  }

  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x0
    const dy = e.clientY - d.y0

    if (!d.started) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) {
        if (Math.abs(dy) > 24) drag.current = null
        return
      }
      const f = flippedRef.current
      const spineX = spread ? d.rect.left + W : d.rect.left
      const rel = d.x0 - spineX
      const dir: 1 | -1 = spread ? (rel >= 0 ? 1 : -1) : dx < 0 ? 1 : -1
      if ((dir === 1 && f >= maxF) || (dir === -1 && f <= 0)) {
        drag.current = null
        return
      }
      // Distancia que debe recorrer el dedo para voltear la hoja completa.
      const dist =
        dir === 1 ? (spread ? rel + W : Math.max(rel, 60)) : spread ? W - rel : Math.max(d.rect.right - d.x0, 60)
      d.started = true
      d.dir = dir
      d.leaf = dir === 1 ? f : f - 1
      d.scale = (2 * W) / Math.max(dist, 40)
      const prevAnim = active.current.get(d.leaf)
      if (prevAnim?.raf) cancelAnimationFrame(prevAnim.raf)
      active.current.set(d.leaf, {})
      surface.current?.setPointerCapture(e.pointerId)
      setHint(false)
    }

    // El borde de la hoja sigue al dedo: posición del borde → ángulo (proyección coseno).
    const edge = clamp((d.dir === 1 ? W : -W) + dx * d.scale, -W, W)
    angles.current[d.leaf] = (-Math.acos(edge / W) * 180) / Math.PI
    paintAll()
    d.hist.push({ x: e.clientX, t: e.timeStamp })
    if (d.hist.length > 6) d.hist.shift()
  }

  const endDrag = (e: RPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null

    if (!d.started) {
      if (cancelled || (e.target as HTMLElement).closest('a, button, input, [data-no-flip]')) return
      const x = e.clientX - d.rect.left
      if (spread) (x >= W ? next : prev)()
      else (x > W * 0.3 ? next : prev)()
      return
    }

    const a = angles.current[d.leaf]
    const first = d.hist[0]
    const last = d.hist[d.hist.length - 1]
    const v = last.t > first.t ? (last.x - first.x) / (last.t - first.t) : 0 // px/ms
    active.current.delete(d.leaf)

    if (d.dir === 1) {
      if (!cancelled && (a < -90 || v < -0.35)) {
        setFlipped(d.leaf + 1)
        animate(d.leaf, -180, { ease: easeOut, sound: true })
      } else animate(d.leaf, 0, { ease: easeOut })
    } else {
      if (!cancelled && (a > -90 || v > 0.35)) {
        setFlipped(d.leaf)
        animate(d.leaf, 0, { ease: easeOut, sound: true })
      } else animate(d.leaf, -180, { ease: easeOut })
    }
  }

  /* ── Esquinas que se levantan al pasar el mouse (solo computadora) ── */
  const hover = useMemo(canHover, [])
  const peelRight = (on: boolean) => {
    const f = flippedRef.current
    if (drag.current?.started || f >= maxF) return
    if (on) animate(f, -20, { duration: 320, ease: easeOut })
    else if (angles.current[f] > -90) animate(f, 0, { duration: 300, ease: easeOut })
  }
  const peelLeft = (on: boolean) => {
    const f = flippedRef.current
    if (drag.current?.started || f <= 0) return
    if (on) animate(f - 1, -160, { duration: 320, ease: easeOut })
    else if (angles.current[f - 1] < -90) animate(f - 1, -180, { duration: 300, ease: easeOut })
  }

  /* ── Datos para la interfaz ── */
  const label = spread
    ? flipped === 0
      ? t.cover
      : flipped === N && pages.length % 2 === 0
        ? t.back
        : `${t.pages} ${2 * flipped - 1}${2 * flipped < pages.length ? `–${2 * flipped}` : ''} ${t.of} ${pages.length - 1}`
    : `${magLabel(pages[flipped], t.cover, t.back)} · ${flipped + 1}/${pages.length}`

  const [scrub, setScrub] = useState(initial)
  useEffect(() => setScrub(flipped), [flipped])
  const commitScrub = () => goTo(scrub)

  // Libro cerrado: centra la portada (o la contraportada) como un libro real sobre la mesa.
  const shift = spread ? (flipped === 0 ? -W / 2 : flipped === N ? W / 2 : 0) : 0
  const rightLeft = N - flipped - 1
  const leftCount = flipped - 1
  const corner = Math.round(W * 0.17)

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className="transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
        style={{ transform: `translateX(${shift}px)` }}
      >
        <div
          ref={surface}
          className="mag-book relative cursor-grab touch-pan-y select-none active:cursor-grabbing"
          style={{ width: spread ? 2 * W : W, height: H, ['--persp' as string]: `${Math.round(W * 3.6)}px` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(e) => endDrag(e, false)}
          onPointerCancel={(e) => endDrag(e, true)}
          aria-roledescription={t.magazine}
        >
          {/* Base y grosor de las hojas restantes */}
          {spread && flipped > 0 && (
            <div className="mag-base absolute top-0" style={{ left: 0, width: W, height: H, boxShadow: stack(leftCount, -1) }} />
          )}
          {(!spread || flipped < N) && (
            <div
              className="mag-base absolute top-0"
              style={{ left: spread ? W : 0, width: W, height: H, boxShadow: stack(rightLeft, 1) }}
            />
          )}

          {leaves.map((leaf, i) => (
            <div
              key={i}
              ref={(el) => {
                els.current[i] = el
              }}
              className="mag-leaf absolute top-0"
              style={{ left: spread ? W : 0, width: W, height: H }}
            >
              <div className="mag-face mag-front">
                <div className="mag-content">
                  <MagazinePageView page={pages[leaf.front]} n={leaf.front} side="right" />
                </div>
              </div>
              <div className="mag-face mag-back">
                <div className="mag-content">
                  {leaf.back !== null ? (
                    <MagazinePageView page={pages[leaf.back]} n={leaf.back} side="left" />
                  ) : (
                    <BlankPage />
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Lomo */}
          {spread && flipped > 0 && flipped < N && <div className="mag-spine pointer-events-none absolute top-0 z-[999] h-full" style={{ left: W - 20, width: 40 }} />}

          {/* Esquinas para levantar la hoja */}
          {hover && flipped < maxF && (
            <div
              className="mag-corner mag-corner-r absolute z-[1000]"
              style={{ left: (spread ? 2 * W : W) - corner, top: H - corner, width: corner, height: corner }}
              onPointerEnter={() => peelRight(true)}
              onPointerLeave={() => peelRight(false)}
            />
          )}
          {hover && spread && flipped > 0 && (
            <div
              className="mag-corner mag-corner-l absolute z-[1000]"
              style={{ left: 0, top: H - corner, width: corner, height: corner }}
              onPointerEnter={() => peelLeft(true)}
              onPointerLeave={() => peelLeft(false)}
            />
          )}

        </div>
      </div>

      {/* Controles */}
      <div className={`flex w-full max-w-xl items-center gap-3 px-2 ${c.bar}`}>
        <button
          onClick={prev}
          disabled={flipped === 0}
          aria-label={t.prev}
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition disabled:opacity-30 ${c.prev}`}
        >
          ←
        </button>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className={`truncate text-center text-xs tabular-nums ${c.label}`} aria-live="polite">
            {hint ? (
              <span className={c.hint}>
                <span className="mag-hand mr-1.5 inline-block">👆</span>
                {hover ? t.hintHover : t.hintTouch}
              </span>
            ) : scrub !== flipped ? `${t.goTo} ${spread ? (scrub === 0 ? t.cover : `${t.pages} ${2 * scrub - 1}–${2 * scrub}`) : magLabel(pages[scrub], t.cover, t.back)}` : label}
          </p>
          <input
            type="range"
            min={0}
            max={maxF}
            value={scrub}
            onChange={(e) => setScrub(Number(e.target.value))}
            onPointerUp={commitScrub}
            onKeyUp={commitScrub}
            aria-label={t.browse}
            className="mag-range w-full"
          />
        </div>
        <button
          onClick={next}
          disabled={flipped >= maxF}
          aria-label={t.next}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-school-gold text-school-900 transition hover:brightness-110 disabled:opacity-30"
        >
          →
        </button>
      </div>
    </div>
  )
}

/** Simula el canto de las hojas que quedan debajo (más hojas = más grueso). */
function stack(n: number, dir: 1 | -1) {
  const layers = Math.max(0, Math.min(n, 7))
  const edges = Array.from(
    { length: layers },
    (_, k) => `${dir * (k + 1) * 0.9}px ${(k + 1) * 0.6}px 0 ${k % 2 ? '#efe9dc' : '#d8cfbc'}`,
  )
  return [...edges, `${dir * 4}px 14px 34px rgb(20 23 155 / 0.16)`].join(', ')
}
