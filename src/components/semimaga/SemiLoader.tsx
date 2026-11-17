import { LOGO, valueColors } from '../../data/semimaga'

type Props = { progress: number; leaving: boolean }

const TEXT = { es: 'Cargando', en: 'Loading' }

function lang(): 'es' | 'en' {
  const q = new URLSearchParams(window.location.search).get('lang')
  if (q === 'en' || q === 'es') return q
  try {
    return localStorage.getItem('clp-lang') === 'en' ? 'en' : 'es'
  } catch {
    return 'es'
  }
}

/**
 * Pantalla de carga de /semimaga: clara, del mismo fondo que la landing, para que al irse
 * la portada aparezca "debajo" sin un corte de color. Al salir se aclara y se desenfoca.
 */
export default function SemiLoader({ progress, leaving }: Props) {
  return (
    <div
      className={`lapaz fixed inset-0 z-50 grid place-items-center bg-[#f6f7fc] font-sans ${leaving ? 'sm-loader-out' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-school-700/15 blur-3xl sm-blob" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-school-gold/20 blur-3xl sm-blob" />

      <div className="sm-loader-in relative flex flex-col items-center">
        {/* El logo aparece solo cuando ya está completo, para no verlo dibujarse a pedazos. */}
        <img
          src={LOGO}
          alt="Colegio La Paz"
          width={640}
          height={240}
          onLoad={(e) => e.currentTarget.classList.remove('opacity-0')}
          className="aspect-[640/240] h-auto w-56 opacity-0 transition-opacity duration-500 sm:w-64"
        />

        {/* Cinco puntos, uno por valor del colegio, que saltan en ola. */}
        <div className="mt-8 flex gap-2.5" aria-hidden="true">
          {valueColors.slice(0, 5).map((c, i) => (
            <span key={i} className="sm-dot h-2.5 w-2.5 rounded-full" style={{ background: c, ['--i' as string]: i }} />
          ))}
        </div>

        <div className="mt-7 h-1 w-48 overflow-hidden rounded-full bg-school-900/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-school-900 via-school-700 to-school-gold transition-[width] duration-500 ease-out"
            style={{ width: `${Math.max(6, progress)}%` }}
          />
        </div>
        <p className="mt-3 text-xs font-bold tracking-wide text-school-900/50">
          {TEXT[lang()]}… <span className="tabular-nums">{progress}%</span>
        </p>
      </div>
    </div>
  )
}
