import { useRef, useState, useSyncExternalStore } from 'react'
import type { IPage } from '../data/interactive'
import PagedBooklet from './interactive/PagedBooklet'
import ScrollBooklet from './interactive/ScrollBooklet'

/** Celular / pantalla angosta → versión de scroll; computadora → versión de páginas. */
const MOBILE_QUERY = '(max-width: 767px)'
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(MOBILE_QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const useIsMobile = () => useSyncExternalStore(subscribe, () => window.matchMedia(MOBILE_QUERY).matches)

export default function InteractiveBooklet({ pages }: { pages: IPage[] }) {
  const isMobile = useIsMobile()
  // El estado vive aquí para no perderlo si se gira el teléfono o cambia el tamaño de ventana.
  const [name, setName] = useState('')
  const [done, setDone] = useState<Set<number>>(new Set())

  // Una función estable por página para marcarla como "explorada".
  const completers = useRef(new Map<number, () => void>())
  const completeFor = (i: number) => {
    if (!completers.current.has(i))
      completers.current.set(i, () => setDone((s) => (s.has(i) ? s : new Set(s).add(i))))
    return completers.current.get(i)!
  }

  const props = { pages, name, setName, done, completeFor }
  return isMobile ? <ScrollBooklet {...props} /> : <PagedBooklet {...props} />
}
