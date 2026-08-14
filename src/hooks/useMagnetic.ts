import { useEffect, useRef } from 'react'
import { gsap } from '../animations/motion'

interface MagneticOptions {
  /** How far the element travels relative to cursor offset. */
  strength?: number
  /** Optional inner element that travels further, for a parallax feel. */
  labelStrength?: number
  enabled?: boolean
}

/**
 * Magnetic hover: the element leans toward the cursor and springs back.
 *
 * `quickTo` setters are created once and reused, so a pointermove costs one
 * property write instead of building a new tween per event.
 */
export function useMagnetic<T extends HTMLElement>({
  strength = 0.32,
  labelStrength = 0.14,
  enabled = true,
}: MagneticOptions = {}) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return

    const label = element.querySelector<HTMLElement>('[data-magnetic-label]')

    const xTo = gsap.quickTo(element, 'x', { duration: 0.6, ease: 'power3.out' })
    const yTo = gsap.quickTo(element, 'y', { duration: 0.6, ease: 'power3.out' })
    const labelX = label ? gsap.quickTo(label, 'x', { duration: 0.8, ease: 'power3.out' }) : null
    const labelY = label ? gsap.quickTo(label, 'y', { duration: 0.8, ease: 'power3.out' }) : null

    const handleMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect()
      const dx = event.clientX - rect.left - rect.width / 2
      const dy = event.clientY - rect.top - rect.height / 2
      xTo(dx * strength)
      yTo(dy * strength)
      labelX?.(dx * labelStrength)
      labelY?.(dy * labelStrength)
    }

    const handleLeave = () => {
      xTo(0)
      yTo(0)
      labelX?.(0)
      labelY?.(0)
    }

    element.addEventListener('pointermove', handleMove)
    element.addEventListener('pointerleave', handleLeave)

    return () => {
      element.removeEventListener('pointermove', handleMove)
      element.removeEventListener('pointerleave', handleLeave)
      gsap.killTweensOf(element)
      if (label) gsap.killTweensOf(label)
      gsap.set(element, { x: 0, y: 0 })
      if (label) gsap.set(label, { x: 0, y: 0 })
    }
  }, [strength, labelStrength, enabled])

  return ref
}
