import { ArrowUpRight } from 'lucide-react'
import type { CaseStudy } from '../../data/work'
import { GenerativeVisual } from '../ui/GenerativeVisual'

/**
 * One case study.
 *
 * Built as a single focusable `article` with an anchor overlay, so the whole
 * card is one tab stop and one hover target rather than a cluster of competing
 * links. Everything that moves on hover also moves on `:focus-within`, which
 * is what makes the gallery browsable without a mouse.
 */
export function CaseCard({ study }: { study: CaseStudy }) {
  return (
    <article className="group relative flex h-full w-full flex-col overflow-hidden border border-[var(--rule)] bg-ink-900 transition-colors duration-500 hover:border-ink-600 focus-within:border-ink-600">
      <div className="relative flex-1 overflow-hidden">
        <GenerativeVisual
          seed={study.seed}
          palette={study.palette}
          className="size-full transition-transform duration-[1.1s] ease-out-expo group-hover:scale-[1.06] group-focus-within:scale-[1.06]"
        />

        {/* The artwork behind these labels is generated, so its brightness at
            any given point is not knowable in advance. A short scrim guarantees
            the contrast rather than hoping for it. */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ink-950/75 to-transparent"
        />
        <span className="type-meta absolute left-5 top-5 tabular text-paper">{study.index}</span>
        <span className="type-meta absolute right-5 top-5 text-paper">{study.year}</span>
      </div>

      <div className="relative z-10 flex flex-col gap-4 p-5 sm:p-7">
        {/* Wraps rather than compresses: at 320px the discipline and the client
            cannot share a line, and tracked uppercase does not shrink well. */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="type-meta text-spark-500">{study.discipline}</p>
          <p className="type-meta">{study.client}</p>
        </div>

        <h3 className="type-h3 max-w-[20ch]">{study.title}</h3>

        {/* Detail is held back until the visitor shows interest in this card. */}
        <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-700 ease-out-expo group-hover:grid-rows-[1fr] group-focus-within:grid-rows-[1fr]">
          <div className="overflow-hidden">
            <p className="type-body pt-1 text-ink-300">{study.summary}</p>

            <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--rule)] pt-5">
              <p>
                <span className="type-h3 block text-paper">{study.outcome.value}</span>
                <span className="type-meta mt-1 block normal-case tracking-normal">
                  {study.outcome.label}
                  <span className="sr-only"> (illustrative figure)</span>
                </span>
              </p>
              <ul className="flex flex-wrap gap-1.5">
                {study.services.map((service) => (
                  <li
                    key={service}
                    className="rounded-full border border-ink-700 px-2.5 py-1 text-[0.6875rem] text-ink-300"
                  >
                    {service}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Full-card affordance. `href` targets the contact section because this
          is a placeholder project — a dead `#` would be a broken link. */}
      <a
        href="#contact"
        data-cursor-label="View"
        className="absolute inset-0 z-20"
        aria-label={`${study.client} — ${study.title}. Discuss a similar project.`}
      >
        <span className="absolute bottom-5 right-5 flex size-10 items-center justify-center rounded-full border border-ink-600 bg-ink-950/70 opacity-0 transition-all duration-500 ease-out-expo group-hover:opacity-100 group-focus-within:opacity-100">
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </span>
      </a>
    </article>
  )
}
