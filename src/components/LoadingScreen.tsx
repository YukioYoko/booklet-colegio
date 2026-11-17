import BookFlip from './BookFlip'

type Props ={ progress: number; leaving: boolean }

export default function LoadingScreen({ progress, leaving }: Props) {
  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-school-900 text-paper ${
        leaving ? 'animate-fade-out' : ''
      }`}
      role="status"
      aria-live="polite"
    >
      {/* Libro animado */}
      <BookFlip className="mb-10 h-24 w-32" />

      <p className="font-display text-3xl font-extrabold tracking-tight">Colegio La Paz</p>
      <p className="mt-1 text-sm text-paper/60">Preparando el booklet…</p>

      <div className="mt-8 h-1.5 w-64 overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-school-gold transition-[width] duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-3 font-sans text-xs tabular-nums text-paper/70">{progress}%</p>
    </div>
  )
}
