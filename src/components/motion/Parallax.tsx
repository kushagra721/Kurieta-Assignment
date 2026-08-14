import { useRef, type ReactNode } from 'react'
import { useGSAP } from '@gsap/react'
import { SCRUB, gsap } from '../../animations/motion'
import { useExperience } from '../../hooks/useExperience'

interface ParallaxProps {
  children: ReactNode
  /** Travel as a percentage of the element's own height, across the scroll. */
  amount?: number
  className?: string
}

/**
 * Scroll-linked depth.
 *
 * Only `yPercent` is animated — a transform the compositor can handle without
 * touching layout. Scrubbed rather than eased so the element stays welded to
 * the scrollbar; parallax that lags behind the scroll reads as lag, not depth.
 */
export function Parallax({ children, amount = 12, className = '' }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { allowMotion, tier } = useExperience()

  useGSAP(
    () => {
      const element = ref.current
      // Low-tier devices skip parallax entirely: it is the least essential
      // effect on the page and the most expensive per scroll frame.
      if (!element || !allowMotion || tier === 'low') return

      gsap.fromTo(
        element,
        { yPercent: -amount / 2 },
        {
          yPercent: amount / 2,
          ease: 'none',
          scrollTrigger: {
            trigger: element,
            start: 'top bottom',
            end: 'bottom top',
            scrub: SCRUB,
          },
        },
      )
    },
    { scope: ref, dependencies: [allowMotion, tier, amount] },
  )

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
