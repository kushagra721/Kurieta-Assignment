import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations/motion'
import { useExperience } from '../../hooks/useExperience'

interface CountUpProps {
  value: number
  suffix?: string
  className?: string
  duration?: number
}

/**
 * Counts a figure up when it scrolls into view.
 *
 * The DOM text is written directly from the tween's `onUpdate` rather than
 * through React state — sixty setState calls per second to render a number
 * would re-render the subtree on every frame for no benefit. The final value
 * is also the server-side/no-JS value, so the figure is never missing.
 */
export function CountUp({ value, suffix = '', className = '', duration = 1.8 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const { allowMotion } = useExperience()

  useGSAP(
    () => {
      const element = ref.current
      if (!element || !allowMotion) return

      const counter = { current: 0 }
      // Reset before the trigger fires, so the figure never flashes its final
      // value and then snap back to zero as it enters the viewport.
      element.textContent = `0${suffix}`

      gsap.to(counter, {
        current: value,
        duration,
        ease: 'power2.out',
        onUpdate: () => {
          element.textContent = `${Math.round(counter.current)}${suffix}`
        },
        scrollTrigger: { trigger: element, start: 'top 90%', once: true },
      })
    },
    { scope: ref, dependencies: [allowMotion, value, suffix, duration] },
  )

  return (
    <span ref={ref} className={`tabular ${className}`}>
      {value}
      {suffix}
    </span>
  )
}
