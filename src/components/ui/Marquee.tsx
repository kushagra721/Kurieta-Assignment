import { Fragment, type ReactNode } from 'react'

interface MarqueeProps {
  items: readonly string[]
  /** Seconds for one full pass. Longer = calmer. */
  duration?: number
  reverse?: boolean
  separator?: ReactNode
  className?: string
  itemClassName?: string
}

/**
 * Infinite ticker.
 *
 * The track is rendered twice and translated -50%, which loops seamlessly with
 * a single CSS animation — no JavaScript, no scroll listener, and it runs on
 * the compositor thread. The duplicate is `aria-hidden` so assistive tech
 * reads the list once; `prefers-reduced-motion` stops it dead (see
 * utilities.css) and it degrades to a static, readable row.
 */
export function Marquee({
  items,
  duration = 46,
  reverse = false,
  separator,
  className = '',
  itemClassName = '',
}: MarqueeProps) {
  const renderRun = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <Fragment key={item}>
          <span className={`whitespace-nowrap ${itemClassName}`}>{item}</span>
          <span aria-hidden="true" className="mx-6 shrink-0 text-ink-500 sm:mx-10">
            {separator ?? '—'}
          </span>
        </Fragment>
      ))}
    </div>
  )

  return (
    <div className={`marquee overflow-hidden ${className}`}>
      <div
        className="marquee-track"
        data-direction={reverse ? 'reverse' : undefined}
        style={{ '--marquee-duration': `${duration}s` } as React.CSSProperties}
      >
        {renderRun(false)}
        {renderRun(true)}
      </div>
    </div>
  )
}
