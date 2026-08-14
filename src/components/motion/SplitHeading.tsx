import { useRef, type ElementType, type ReactNode } from 'react'
import { useGSAP } from '@gsap/react'
import { DURATION, EASE, STAGGER, SplitText, gsap } from '../../animations/motion'
import { useExperience } from '../../hooks/useExperience'
import { asComponent } from '../../lib/polymorphic'

interface SplitHeadingProps {
  children: ReactNode
  /** Rendered element — keep the document outline correct at every use site. */
  as?: ElementType
  className?: string
  /** `scroll` waits for the viewport; `ready` fires after the preloader. */
  trigger?: 'scroll' | 'ready'
  delay?: number
  id?: string
}

/**
 * Headline that reveals line-by-line from behind a mask.
 *
 * SplitText's `mask: 'lines'` builds the overflow wrapper itself, and
 * `autoSplit` re-splits when the web font finishes loading or the element
 * reflows — without it, lines measured against the fallback font stay wrong
 * after the swap. `aria: 'auto'` keeps the original string exposed to screen
 * readers even though the DOM is now one span per line.
 *
 * Under reduced motion nothing is split at all: the heading simply renders.
 */
export function SplitHeading({
  children,
  as = 'h2',
  className = '',
  trigger = 'scroll',
  delay = 0,
  id,
}: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null)
  const { allowMotion, isReady } = useExperience()
  const active = allowMotion && (trigger === 'scroll' || isReady)

  useGSAP(
    () => {
      const element = ref.current
      if (!element || !active) return

      const split = SplitText.create(element, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        aria: 'auto',
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 115,
            duration: DURATION.reveal,
            ease: EASE.out,
            stagger: STAGGER.lines,
            delay,
            scrollTrigger:
              trigger === 'scroll'
                ? { trigger: element, start: 'top 88%', once: true }
                : undefined,
          }),
      })

      return () => split.revert()
    },
    { scope: ref, dependencies: [active, delay, trigger] },
  )

  const Tag = asComponent(as)

  // `useGSAP` runs in a layout effect, so the from-state is applied before the
  // browser paints — no flash of un-animated text, and no `opacity: 0` left
  // behind if JavaScript never runs.
  return (
    <Tag id={id} ref={ref} className={className}>
      {children}
    </Tag>
  )
}
