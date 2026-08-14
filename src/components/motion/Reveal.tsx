import { useRef, type ElementType, type ReactNode } from 'react'
import { useGSAP } from '@gsap/react'
import { DURATION, EASE, STAGGER, gsap } from '../../animations/motion'
import { useExperience } from '../../hooks/useExperience'
import { asComponent } from '../../lib/polymorphic'

interface RevealProps {
  children: ReactNode
  as?: ElementType
  className?: string
  /** Stagger direct children instead of moving the wrapper as one block. */
  stagger?: boolean
  /** Vertical travel in pixels. Kept small — this should read as a fade. */
  y?: number
  delay?: number
  start?: string
}

/**
 * The workhorse scroll reveal.
 *
 * One shared component means one easing curve, one distance and one trigger
 * point across the entire page — which is what makes the scroll feel composed
 * rather than like motion sprinkled on top. Anything needing bespoke
 * choreography builds its own timeline instead of stretching this.
 */
export function Reveal({
  children,
  as = 'div',
  className = '',
  stagger = false,
  y = 28,
  delay = 0,
  start = 'top 85%',
}: RevealProps) {
  const ref = useRef<HTMLElement>(null)
  const { allowMotion } = useExperience()

  useGSAP(
    () => {
      const element = ref.current
      if (!element || !allowMotion) return

      const targets = stagger ? Array.from(element.children) : element
      if (stagger && (targets as Element[]).length === 0) return

      gsap.from(targets, {
        opacity: 0,
        y,
        duration: DURATION.reveal,
        ease: EASE.outSoft,
        delay,
        stagger: stagger ? STAGGER.items : 0,
        scrollTrigger: { trigger: element, start, once: true },
      })
    },
    { scope: ref, dependencies: [allowMotion, stagger, y, delay, start] },
  )

  const Tag = asComponent(as)

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}
