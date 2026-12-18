import { memo } from 'react'
import type { ReactNode } from 'react'
import type { MagPage } from '../../data/magazine'

type Side = 'left' | 'right'

/**
 * Todas las medidas usan `em` y la letra base se escala con el ancho de la hoja (cqw),
 * así cada página se ve como impresa: igual en celular que en una pantalla grande.
 *
 * Las fotos tienen dos tamaños y nada más, para que dos páginas abiertas se vean parejas:
 *   BANDA (30%)  franja de arriba en las páginas de texto: datos, listas, horarios y admisiones.
 *                A 30% de una hoja 3:4 la franja queda exactamente en 2.5:1, que es la proporción
 *                de las fotos anchas del colegio (1400x560): se ven completas, sin recorte.
 *   FOTO  (52%)  páginas que manda la foto: la cita de apertura y los reportajes.
 */
const BANDA = 'h-[33%] shrink-0'
const FOTO = 'h-[56%] shrink-0'

function Folio({ n, side, light }: { n: number; side: Side; light?: boolean }) {
  return (
    <div
      className={`absolute bottom-[1.3em] flex items-center gap-[0.6em] text-[0.62em] uppercase tracking-[0.2em] ${
        side === 'left' ? 'left-[2.2em]' : 'right-[2.2em] flex-row-reverse'
      } ${light ? 'text-paper/80' : 'text-stone-500'}`}
    >
      <span className="font-display text-[1.5em] font-bold tracking-normal">{n}</span>
      <span>Colegio La Paz</span>
    </div>
  )
}

function Kicker({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`flex items-center gap-[0.6em] text-[0.68em] font-semibold uppercase tracking-[0.28em] ${light ? 'text-school-gold' : 'text-school-700'}`}>
      <span className="h-[2px] w-[2em] bg-school-gold" />
      {children}
    </p>
  )
}

function WhatsAppIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.9L2.2 21.8l4.8-1.3A9.8 9.8 0 1 0 12 2.2Z" />
      <path
        fill="#25D366"
        d="M9.1 7.3c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.9 4.5 4 2.2.9 2.7.7 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.5-1.4-1.8-.1-.3 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-2Z"
      />
    </svg>
  )
}

type ViewProps = { page: MagPage; n: number; side: Side }

function MagazinePageViewInner({ page, n, side }: ViewProps) {
  switch (page.kind) {
    case 'cover':
      return (
        <div className="relative h-full text-paper">
          <img src={page.image} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/5 to-black/75" />
          <div className="relative flex h-full flex-col p-[1.8em]">
            <div className="flex justify-between text-[0.6em] uppercase tracking-[0.25em] text-paper/85">
              <span>{page.issue}</span>
              <span>{page.label ?? 'Revista institucional'}</span>
            </div>
            <h1
              className={`mt-[0.1em] font-display font-black leading-[0.85] tracking-tight ${
                page.masthead.length > 7 ? 'text-[3.5em]' : 'text-[5.4em]'
              }`}
            >
              {page.masthead}
            </h1>
            <p className="mt-[0.4em] text-[0.68em] uppercase tracking-[0.35em] text-school-gold">Colegio La Paz</p>
            <div className="mt-auto">
              <ul className="mb-[1.2em] space-y-[0.5em] border-l-[3px] border-school-gold pl-[0.8em]">
                {page.lines.map((l) => (
                  <li key={l} className="text-[0.85em] font-semibold leading-tight">{l}</li>
                ))}
              </ul>
              <p className="font-display text-[3em] font-extrabold italic leading-none">{page.headline}</p>
            </div>
          </div>
        </div>
      )

    case 'quote':
      return (
        <div className="relative flex h-full flex-col">
          <img src={page.image} alt="" draggable={false} style={{ objectPosition: page.focus }} className={`w-full object-cover ${FOTO}`} />
          <div className="flex flex-1 flex-col p-[2em] pb-[2.8em]">
            <Kicker>{page.kicker}</Kicker>
            <div className="relative mt-[0.6em]">
              <span className="absolute -left-[0.1em] -top-[0.45em] font-display text-[5em] leading-none text-school-gold/40">“</span>
              <p className="relative font-display text-[1.45em] font-semibold italic leading-[1.25] text-school-900">{page.quote}</p>
            </div>
            <p className="mt-auto text-[0.74em] leading-[1.55] text-stone-600">{page.body}</p>
          </div>
          <Folio n={n} side={side} />
        </div>
      )

    case 'fullbleed':
      return (
        <div className="relative h-full text-paper">
          <img
            src={page.image}
            alt=""
            draggable={false}
            style={{ objectPosition: page.focus }}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-school-900/95 via-school-900/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-[2em] pb-[3.4em]">
            <Kicker light>{page.kicker}</Kicker>
            <h2 className="mt-[0.3em] font-display text-[3em] font-black leading-[0.95]">{page.title}</h2>
            <p className="mt-[0.7em] text-[0.82em] leading-[1.5] text-paper/85">{page.body}</p>
          </div>
          <Folio n={n} side={side} light />
        </div>
      )

    case 'stat': {
      return (
        <div className="relative flex h-full flex-col bg-school-900 p-[2em] pb-[2.8em] text-paper">
          {page.image && (
            <img
              src={page.image}
              alt=""
              draggable={false}
              style={{ objectPosition: page.focus }}
              className={`-mx-[2em] -mt-[2em] mb-[1em] w-[calc(100%+4em)] max-w-none object-cover ${BANDA}`}
            />
          )}
          <Kicker light>{page.kicker}</Kicker>
          {page.number ? (
            <div className="mt-[0.4em] flex items-end gap-[0.3em]">
              <span className="font-display text-[5.5em] font-black leading-[0.8] text-school-gold">{page.number}</span>
              <span className="mb-[0.5em] font-display text-[1.6em] font-bold leading-[1.05]">{page.title}</span>
            </div>
          ) : (
            /* Sin número: el título es el protagonista de la página (p. ej. "Bicultural"). */
            <h2 className="mt-[0.25em] font-display text-[4.6em] font-black leading-[0.88] text-school-gold">{page.title}</h2>
          )}
          <p className="mt-[1em] text-[0.8em] leading-[1.55] text-paper/75">{page.body}</p>
          <ul className="mt-auto">
            {page.items.map((it) => (
              <li
                key={it.name}
                className="flex flex-col items-center gap-[0.1em] border-t border-white/15 py-[0.4em] text-center"
              >
                <span className="font-display text-[1.5em] font-black leading-[1.05]">{it.name}</span>
                <span className="text-[1em] font-bold text-school-gold">{it.detail}</span>
              </li>
            ))}
          </ul>
          <Folio n={n} side={side} light />
        </div>
      )
    }

    case 'feature': {
      const image = (
        <figure className={`relative ${FOTO}`}>
          <img src={page.image} alt={page.caption} draggable={false} style={{ objectPosition: page.focus }} className="h-full w-full object-cover" />
          <figcaption className="absolute bottom-0 left-0 bg-paper/90 px-[0.8em] py-[0.3em] text-[0.56em] uppercase tracking-[0.15em] text-stone-600">
            {page.caption}
          </figcaption>
        </figure>
      )
      // Foto abajo sin datos: la foto ocupa todo el espacio libre (así caben fotos verticales).
      const tallImage = page.imageBottom && !page.facts?.length
      return (
        <div className="relative flex h-full flex-col">
          {!page.imageBottom && image}
          <div className={`flex flex-col px-[2em] ${tallImage ? '' : 'flex-1'} ${page.imageBottom ? 'pt-[2em] pb-[1em]' : 'pt-[1.3em] pb-[2.8em]'}`}>
            <Kicker>{page.kicker}</Kicker>
            <h2 className="mt-[0.3em] font-display text-[2em] font-extrabold leading-[1.02] text-school-900">{page.title}</h2>
            <p className="mt-[0.6em] text-[0.74em] leading-[1.55] text-stone-700">{page.body}</p>
            {page.quote && (
              <p className="mt-[0.7em] border-l-[3px] border-school-gold pl-[0.7em] font-display text-[0.85em] italic leading-[1.35] text-school-700">
                {page.quote}
              </p>
            )}
            {page.facts && page.facts.length > 0 && (
              <dl className="mt-auto grid grid-cols-3 gap-[0.8em] border-t border-stone-300 pt-[0.7em]">
                {page.facts.map((f) => (
                  <div key={f.label}>
                    <dt className="text-[0.52em] uppercase tracking-[0.18em] text-stone-500">{f.label}</dt>
                    <dd className="font-display text-[0.92em] font-bold leading-tight text-school-900">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {page.imageBottom && (
            <div className={`px-[2em] pb-[2.8em] [&>figure]:h-full ${tallImage ? 'min-h-0 flex-1' : FOTO}`}>{image}</div>
          )}
          <Folio n={n} side={side} />
        </div>
      )
    }

    case 'list': {
      const dark = page.tone === 'dark'
      const twoCols = page.items.length > 6
      return (
        <div className={`relative flex h-full flex-col p-[2em] pb-[2.8em] ${dark ? 'bg-school-900 text-paper' : ''}`}>
          {page.image && (
            <img
              src={page.image}
              alt=""
              draggable={false}
              style={{ objectPosition: page.focus }}
              className={`-mx-[2em] -mt-[2em] mb-[1em] w-[calc(100%+4em)] max-w-none object-cover ${BANDA}`}
            />
          )}
          <Kicker light={dark}>{page.kicker}</Kicker>
          <h2 className={`mt-[0.3em] font-display text-[2.3em] font-extrabold leading-[1.02] ${dark ? '' : 'text-school-900'}`}>{page.title}</h2>
          <ol className={`mt-[1.2em] flex-1 ${twoCols ? 'grid grid-cols-2 content-evenly gap-x-[1.2em]' : 'flex flex-col justify-evenly'}`}>
            {page.items.map((it, i) => (
              <li
                key={it}
                className={`flex items-start gap-[0.7em] border-b py-[0.6em] ${dark ? 'border-white/15' : 'border-stone-300/70'}`}
              >
                <span className="mt-[0.1em] grid h-[1.6em] w-[1.6em] shrink-0 place-items-center rounded-full bg-school-gold text-[0.7em] font-black text-school-900">
                  {i + 1}
                </span>
                <span className={`leading-[1.3] ${twoCols ? 'text-[0.8em] font-semibold' : 'text-[1.05em] font-semibold'}`}>{it}</span>
              </li>
            ))}
          </ol>
          <Folio n={n} side={side} light={dark} />
        </div>
      )
    }

    case 'gallery':
      return (
        <div className="relative flex h-full flex-col p-[1.6em] pb-[3em]">
          <Kicker>{page.kicker}</Kicker>
          <h2 className="mt-[0.3em] font-display text-[2em] font-extrabold leading-[1.02] text-school-900">{page.title}</h2>
          <div className="mt-[0.7em] grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-[0.35em]">
            {page.images.map((im, i) => (
              <figure key={im.src + i} className="relative min-h-0 overflow-hidden">
                <img src={im.src} alt={im.caption ?? ''} draggable={false} className="h-full w-full object-cover" />
                {im.caption && (
                  <figcaption className="absolute bottom-0 left-0 bg-paper/90 px-[0.6em] py-[0.2em] text-[0.52em] uppercase tracking-[0.15em] text-stone-600">
                    {im.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
          <Folio n={n} side={side} />
        </div>
      )

    case 'schedule':
      return (
        <div className="relative flex h-full flex-col">
          {page.image && (
            <img src={page.image} alt="" draggable={false} style={{ objectPosition: page.focus }} className={`w-full object-cover ${BANDA}`} />
          )}
          <div className="flex flex-1 flex-col px-[2em] pb-[2.8em] pt-[1.3em]">
            <Kicker>{page.kicker}</Kicker>
            <h2 className="mt-[0.3em] font-display text-[2em] font-extrabold leading-[1.02] text-school-900">{page.title}</h2>
            <div className="mt-[0.8em] flex flex-1 flex-col justify-around gap-[0.6em]">
              {page.blocks.map((b) => (
                <div key={b.title} className="border-l-[3px] border-school-gold pl-[0.8em]">
                  <div className="flex flex-wrap items-baseline gap-x-[0.6em]">
                    <h3 className="font-display text-[1.05em] font-bold text-school-900">{b.title}</h3>
                    {b.time && <span className="text-[0.62em] font-semibold uppercase tracking-[0.12em] text-school-700">{b.time}</span>}
                  </div>
                  <div className="mt-[0.4em] flex flex-wrap gap-[0.4em]">
                    {b.items.map((it) => (
                      <span key={it} className="rounded-full bg-school-900/[0.07] px-[0.8em] py-[0.25em] text-[0.68em] font-semibold text-school-900">
                        {it}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Folio n={n} side={side} />
        </div>
      )

    case 'whatsapp':
      return (
        <div className="relative flex h-full flex-col bg-school-900 p-[2em] pb-[2.8em] text-paper">
          {page.image && (
            <img
              src={page.image}
              alt=""
              draggable={false}
              style={{ objectPosition: page.focus }}
              className={`-mx-[2em] -mt-[2em] mb-[1em] w-[calc(100%+4em)] max-w-none object-cover ${BANDA}`}
            />
          )}
          <Kicker light>{page.kicker}</Kicker>
          <h2 className="mt-[0.4em] font-display text-[2.4em] font-black leading-[0.95]">{page.title}</h2>
          <p className="mt-[0.6em] text-[0.82em] leading-[1.5] text-paper/80">{page.body}</p>
          <ol className="mt-[0.9em] space-y-[0.45em]">
            {page.steps.map((s, i) => (
              <li key={s} className="flex items-center gap-[0.7em] text-[0.8em]">
                <span className="grid h-[1.8em] w-[1.8em] shrink-0 place-items-center rounded-full border-2 border-school-gold font-black text-school-gold">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
          <a
            data-no-flip
            href={`https://wa.me/${page.wa}?text=${encodeURIComponent(page.message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto flex items-center justify-center gap-[0.5em] rounded-full bg-[#25D366] py-[0.75em] text-[0.95em] font-extrabold text-white shadow-lg transition hover:brightness-105"
          >
            <WhatsAppIcon className="h-[1.3em] w-[1.3em]" />
            {page.cta ?? 'Escríbenos por WhatsApp'}
          </a>
          <div className="mt-[0.6em] space-y-[0.15em] text-center text-[0.64em] text-paper/65">
            {page.lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
          <Folio n={n} side={side} light />
        </div>
      )

    case 'back':
      return (
        <div className="relative flex h-full flex-col items-center justify-center bg-school-900 p-[2em] text-center text-paper">
          <img src={page.image} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover opacity-15 grayscale" />
          <div className="relative">
            <p className="font-display text-[3.4em] font-black leading-none">{page.masthead}</p>
            <span className="mx-auto mt-[0.6em] block h-[3px] w-[3em] bg-school-gold" />
            <p className="mt-[0.8em] font-display text-[1.5em] italic">{page.tagline}</p>
            {page.lines.map((l) => (
              <p key={l} className="mt-[0.4em] text-[0.7em] uppercase tracking-[0.22em] text-paper/65">{l}</p>
            ))}
          </div>
        </div>
      )
  }
}

export const MagazinePageView = memo(MagazinePageViewInner)

/** Reverso de una hoja en la vista de una sola página (celular). */
export function BlankPage() {
  return <div className="h-full bg-paper" />
}
