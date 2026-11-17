import { pageLabel } from '../../data/interactive'
import type { IPage } from '../../data/interactive'

type Props = {
  pages: IPage[]
  current: number
  done: Set<number>
  onSelect: (i: number) => void
  onClose: () => void
}

/** Índice lateral compartido por la versión de páginas y la de scroll. */
export default function Toc({ pages, current, done, onSelect, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50" />
      <aside
        className="animate-slide-in relative h-full w-72 max-w-[85vw] overflow-y-auto bg-paper p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-extrabold text-school-900">Índice</h2>
          <button onClick={onClose} className="p-2 text-stone-500 hover:text-stone-900" aria-label="Cerrar índice">✕</button>
        </div>
        <ol className="mt-6 space-y-1">
          {pages.map((p, i) => (
            <li key={i}>
              <button
                onClick={() => {
                  onSelect(i)
                  onClose()
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                  i === current ? 'bg-school-900 text-paper' : 'text-stone-700 hover:bg-stone-200'
                }`}
              >
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                    done.has(i) ? 'bg-emerald-500 text-white' : i === current ? 'bg-school-gold text-school-900' : 'bg-stone-300 text-stone-600'
                  }`}
                >
                  {done.has(i) ? '✓' : i + 1}
                </span>
                {pageLabel(p)}
              </button>
            </li>
          ))}
        </ol>
        <a href="/" className="mt-8 block text-sm text-school-700 underline">← Ver versión clásica</a>
      </aside>
    </div>
  )
}
