import { Plus } from 'lucide-react'
import type { Service } from '../../data/services'
import { GenerativeVisual } from '../ui/GenerativeVisual'

interface ServiceRowProps {
  service: Service
  index: number
  isOpen: boolean
  onToggle: () => void
}

const PALETTE_FOR_HUE = {
  signal: 'signal',
  spark: 'spark',
  mixed: 'dual',
} as const

/**
 * One practice area, as a disclosure row.
 *
 * The interaction is a real ARIA disclosure — a `button` controlling a
 * `region` — so it works from the keyboard and reads correctly to a screen
 * reader, while still behaving like an agency site: the row lifts on hover, a
 * generated visual fades in behind it, and the panel opens on a
 * `grid-template-rows` transition (animating `fr` instead of a measured pixel
 * height means no layout thrash and no JavaScript measuring pass).
 */
export function ServiceRow({ service, index, isOpen, onToggle }: ServiceRowProps) {
  const panelId = `service-panel-${service.id}`
  const buttonId = `service-trigger-${service.id}`

  return (
    <li className="group relative border-b border-[var(--rule)]">
      {/* Hover artwork. Fades in behind the row on desktop only — on touch
          there is no hover state to reveal it, and the open panel does the job. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden opacity-0 transition-opacity duration-500 ease-out-quint group-hover:opacity-100 lg:block"
      >
        <GenerativeVisual
          seed={index * 37 + 11}
          palette={PALETTE_FOR_HUE[service.hue]}
          className="size-full opacity-25"
        />
      </div>

      <h3>
        <button
          id={buttonId}
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          data-cursor-label={isOpen ? 'Close' : 'Explore'}
          className="relative flex w-full items-center gap-5 py-7 text-left transition-colors duration-300 lg:gap-10 lg:py-10"
        >
          <span
            className={`type-meta tabular w-8 shrink-0 transition-colors duration-300 ${
              isOpen ? 'text-spark-500' : 'text-ink-400 group-hover:text-spark-500'
            }`}
          >
            {service.index}
          </span>

          <span className="type-h2 flex-1 transition-transform duration-500 ease-out-expo lg:group-hover:translate-x-3">
            {service.title}
          </span>

          <span className="type-body hidden max-w-[30ch] text-right text-ink-300 xl:block">
            {service.summary}
          </span>

          <span
            aria-hidden="true"
            className={`flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-500 ease-out-expo ${
              isOpen
                ? 'border-spark-500 bg-spark-500 text-paper'
                : 'border-ink-600 text-ink-200 group-hover:border-ink-300'
            }`}
          >
            {/* The glyph rotates, not the disc. Rotating the container would
                give it a bounding box √2 times wider than the circle it draws,
                which reads as phantom overflow in the row. */}
            <Plus
              className={`size-4 transition-transform duration-500 ease-out-expo ${
                isOpen ? 'rotate-45' : ''
              }`}
            />
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className="relative grid transition-[grid-template-rows] duration-700 ease-out-expo"
        style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <div className="grid gap-8 pb-10 lg:grid-cols-12 lg:gap-12 lg:pl-[3.25rem]">
            <p className="type-lead lg:col-span-6">{service.description}</p>

            <div className="lg:col-span-5 lg:col-start-8">
              <p className="type-meta mb-4">Capabilities</p>
              <ul className="flex flex-wrap gap-2">
                {service.capabilities.map((capability) => (
                  <li
                    key={capability}
                    className="rounded-full border border-ink-700 px-3.5 py-1.5 text-[0.8125rem] text-ink-200"
                  >
                    {capability}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </li>
  )
}
