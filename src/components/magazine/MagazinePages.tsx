import { memo } from 'react'
import type { ReactNode } from 'react'
import type { MagPage } from '../../data/magazine'

export type Side = 'left' | 'right'

/**
 * Todas las medidas usan `em` y la letra base se escala con el ancho de la hoja (cqw),
 * así cada página se ve como impresa: igual en celular que en una pantalla grande.
 */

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

export function WhatsAppIcon({ className = '' }: { className?: string }) {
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

type ViewProps ={ page: MagPage; n: number; side: Side; onJump: (page: number) => void }

function MagazinePageViewInner({ page, n, side, onJump }: ViewProps) {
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

    case 'editorial':
      return (
        <div className="relative flex h-full flex-col p-[2em] pb-[3.2em]">
          <Kicker>{page.kicker}</Kicker>
          <h2 className="mt-[0.4em] font-display text-[2.3em] font-extrabold leading-[1.05] text-school-900">{page.title}</h2>
          <div className="mt-[1em] columns-2 gap-[1.4em] text-[0.74em] leading-[1.55] text-stone-700 [column-rule:1px_solid_rgb(0_0_0/0.08)]">
            {page.paragraphs.map((p, i) => (
              <p
                key={i}
                className={`mb-[0.8em] ${
                  i === 0
                    ? 'first-letter:float-left first-letter:mr-[0.08em] first-letter:font-display first-letter:text-[3.6em] first-letter:font-black first-letter:leading-[0.8] first-letter:text-school-700'
                    : ''
                }`}
              >
                {p}
              </p>
            ))}
          </div>
          <div className="mt-auto flex items-center gap-[0.8em] border-t border-stone-300 pt-[0.9em]">
            <img src={page.image} alt="" draggable={false} className="h-[3.2em] w-[3.2em] rounded-full object-cover grayscale" />
            <div>
              <p className="font-display text-[1.1em] font-bold italic text-school-900">{page.signature}</p>
              <p className="text-[0.65em] uppercase tracking-[0.2em] text-stone-500">{page.role}</p>
            </div>
          </div>
          <Folio n={n} side={side} />
        </div>
      )

    case 'contents':
      return (
        <div className="relative flex h-full flex-col p-[2em] pb-[3.2em]">
          <h2 className="font-display text-[3.4em] font-black leading-none text-school-900">{page.title}</h2>
          <span className="mt-[0.5em] h-[3px] w-[3em] bg-school-gold" />
          <ol className="mt-[1em] flex-1">
            {page.entries.map((e) => (
              <li key={e.page}>
                <button
                  data-no-flip
                  onClick={() => onJump(e.page)}
                  className="group flex w-full items-baseline gap-[0.8em] border-b border-stone-300/70 py-[0.55em] text-left"
                >
                  <span className="w-[1.6em] font-display text-[1.5em] font-black text-school-gold">{String(e.page).padStart(2, '0')}</span>
                  <span className="flex-1">
                    <span className="block text-[0.58em] uppercase tracking-[0.22em] text-stone-500">{e.section}</span>
                    <span className="block font-display text-[1.15em] font-bold text-school-900 transition group-hover:translate-x-[0.3em] group-hover:text-school-700">
                      {e.label}
                    </span>
                  </span>
                  <span className="text-[0.8em] text-stone-400 transition group-hover:text-school-700">→</span>
                </button>
              </li>
            ))}
          </ol>
          <img src={page.image} alt="" draggable={false} className="mt-[1em] h-[22%] w-full object-cover" />
          <Folio n={n} side={side} />
        </div>
      )

    case 'quote':
      return (
        <div className="relative flex h-full flex-col">
          <img src={page.image} alt="" draggable={false} className="h-[46%] w-full object-cover" />
          <div className="flex flex-1 flex-col p-[2em] pb-[3.2em]">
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
          <img src={page.image} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-school-900/95 via-school-900/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-[2em] pb-[3.4em]">
            <Kicker light>{page.kicker}</Kicker>
            <h2 className="mt-[0.3em] font-display text-[3em] font-black leading-[0.95]">{page.title}</h2>
            <p className="mt-[0.7em] text-[0.82em] leading-[1.5] text-paper/85">{page.body}</p>
          </div>
          <Folio n={n} side={side} light />
        </div>
      )

    case 'values':
      return (
        <div className="relative flex h-full flex-col p-[2em] pb-[3.2em]">
          <Kicker>{page.kicker}</Kicker>
          <h2 className="mt-[0.3em] font-display text-[2.4em] font-extrabold leading-none text-school-900">{page.title}</h2>
          <div className="mt-[1.2em] grid flex-1 grid-cols-2 gap-x-[1.2em] gap-y-[1em]">
            {page.items.map((it, i) => (
              <div key={it.title} className="flex flex-col border-t-[3px] border-school-900 pt-[0.6em]">
                <span className="font-display text-[3em] font-black leading-none text-transparent [-webkit-text-stroke:1.5px_var(--color-school-gold)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-[0.2em] font-display text-[1.25em] font-bold text-school-900">{it.title}</h3>
                <p className="mt-[0.3em] text-[0.72em] leading-[1.5] text-stone-600">{it.body}</p>
              </div>
            ))}
          </div>
          <Folio n={n} side={side} />
        </div>
      )

    case 'stat':
      return (
        <div className="relative flex h-full flex-col bg-school-900 p-[2em] pb-[3.2em] text-paper">
          <Kicker light>{page.kicker}</Kicker>
          <div className="mt-[0.4em] flex items-end gap-[0.3em]">
            <span
              className={`font-display font-black leading-[0.8] text-school-gold ${page.number.length > 2 ? 'text-[5.5em]' : 'text-[9em]'}`}
            >
              {page.number}
            </span>
            <span className="mb-[0.5em] font-display text-[1.6em] font-bold leading-[1.05]">{page.title}</span>
          </div>
          <p className="mt-[1em] text-[0.8em] leading-[1.55] text-paper/75">{page.body}</p>
          <ul className="mt-auto">
            {page.items.map((it) => (
              <li key={it.name} className="flex items-baseline gap-[0.5em] border-t border-white/15 py-[0.65em]">
                <span className="font-display text-[1.15em] font-bold">{it.name}</span>
                <span className="mx-[0.3em] flex-1 border-b border-dotted border-white/25" />
                <span className="text-[0.66em] uppercase tracking-[0.15em] text-paper/70">{it.detail}</span>
              </li>
            ))}
          </ul>
          <Folio n={n} side={side} light />
        </div>
      )

    case 'feature': {
      const image = (
        <figure className="relative h-[44%] shrink-0">
          <img src={page.image} alt={page.caption} draggable={false} className="h-full w-full object-cover" />
          <figcaption className="absolute bottom-0 left-0 bg-paper/90 px-[0.8em] py-[0.3em] text-[0.56em] uppercase tracking-[0.15em] text-stone-600">
            {page.caption}
          </figcaption>
        </figure>
      )
      return (
        <div className="relative flex h-full flex-col">
          {!page.imageBottom && image}
          <div className={`flex flex-1 flex-col px-[2em] ${page.imageBottom ? 'pt-[2em] pb-[1em]' : 'pt-[1.3em] pb-[3.2em]'}`}>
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
          {page.imageBottom && <div className="h-[42%] shrink-0 px-[2em] pb-[2.8em] [&>figure]:h-full">{image}</div>}
          <Folio n={n} side={side} />
        </div>
      )
    }

    case 'contact':
      return (
        <div className="relative flex h-full flex-col bg-school-700 p-[2em] pb-[3.2em] text-paper">
          <Kicker light>{page.kicker}</Kicker>
          <h2 className="mt-[0.4em] font-display text-[3.6em] font-black leading-[0.9]">{page.title}</h2>
          <p className="mt-[0.8em] text-[0.85em] leading-[1.5] text-paper/85">{page.body}</p>
          <div className="mt-auto space-y-[0.3em] text-[0.8em] text-paper/85">
            {page.lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
          <a
            data-no-flip
            href={`mailto:${page.email}?subject=${encodeURIComponent('Quiero agendar una visita')}`}
            className="mt-[1em] block rounded-full bg-school-gold py-[0.7em] text-center text-[0.85em] font-bold text-school-900 transition hover:brightness-110"
          >
            Agendar visita ✉
          </a>
          <p className="mt-[0.5em] text-center text-[0.62em] text-paper/60">{page.email}</p>
          <Folio n={n} side={side} light />
        </div>
      )

    case 'list': {
      const dark = page.tone === 'dark'
      const twoCols = page.items.length > 6
      return (
        <div className={`relative flex h-full flex-col p-[2em] pb-[3.2em] ${dark ? 'bg-school-900 text-paper' : ''}`}>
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
        <div className="relative flex h-full flex-col p-[2em] pb-[3.2em]">
          <Kicker>{page.kicker}</Kicker>
          <h2 className="mt-[0.3em] font-display text-[2em] font-extrabold leading-[1.02] text-school-900">{page.title}</h2>
          <div className="mt-[1em] grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-[0.5em]">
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
          {page.image && <img src={page.image} alt="" draggable={false} className="h-[30%] w-full shrink-0 object-cover" />}
          <div className="flex flex-1 flex-col px-[2em] pb-[3.2em] pt-[1.3em]">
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
        <div className="relative flex h-full flex-col bg-school-900 p-[2em] pb-[3.2em] text-paper">
          <Kicker light>{page.kicker}</Kicker>
          <h2 className="mt-[0.4em] font-display text-[2.6em] font-black leading-[0.95]">{page.title}</h2>
          <p className="mt-[0.6em] text-[0.82em] leading-[1.5] text-paper/80">{page.body}</p>
          <ol className="mt-[1em] space-y-[0.55em]">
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
          <div className="mt-[0.8em] space-y-[0.15em] text-center text-[0.64em] text-paper/65">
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
