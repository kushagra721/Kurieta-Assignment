import { useEffect, useRef, useState } from 'react'
import { gsap } from '../../animations/motion'
import { getPointer, subscribePointer } from '../../lib/pointer'

/**
 * Custom cursor — a precise dot plus a ring that trails it.
 *
 * Deliberately restrained: it never replaces the pointer with a novelty shape,
 * and it only changes state where the change carries information (interactive
 * target, or a labelled affordance like "View case"). It is mounted only when
 * the device profile reports a fine pointer and motion is allowed, so touch
 * users and reduced-motion users get their native cursor untouched.
 *
 * Positioning is driven straight from the shared pointer store inside GSAP's
 * ticker — no React state per frame, no extra rAF loop.
 */
export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState<string | null>(null)

  useEffect(() => {
    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    const unsubscribe = subscribePointer()
    document.documentElement.setAttribute('data-custom-cursor', 'true')

    const dotX = gsap.quickSetter(dot, 'x', 'px')
    const dotY = gsap.quickSetter(dot, 'y', 'px')
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.42, ease: 'power3.out' })
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.42, ease: 'power3.out' })

    let visible = false
    const render = () => {
      const pointer = getPointer()
      if (!visible && pointer.active) {
        visible = true
        gsap.to([dot, ring], { autoAlpha: 1, duration: 0.3 })
      }
      dotX(pointer.x)
      dotY(pointer.y)
      ringX(pointer.x)
      ringY(pointer.y)
    }

    gsap.ticker.add(render)

    // Delegated hover detection: one pair of listeners for the whole document
    // instead of a listener per interactive element.
    const INTERACTIVE = 'a, button, input, textarea, [data-cursor]'

    const handleOver = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest?.(INTERACTIVE)
      if (!target) return
      const cursorLabel = target.getAttribute('data-cursor-label')
      setLabel(cursorLabel)
      gsap.to(ring, {
        scale: cursorLabel ? 2.6 : 1.7,
        borderColor: 'var(--color-paper)',
        backgroundColor: cursorLabel ? 'var(--color-signal-500)' : 'transparent',
        duration: 0.4,
        ease: 'expo.out',
      })
      gsap.to(dot, { scale: cursorLabel ? 0 : 0.4, duration: 0.3, ease: 'expo.out' })
    }

    const handleOut = (event: PointerEvent) => {
      if (!(event.target as Element | null)?.closest?.(INTERACTIVE)) return
      setLabel(null)
      gsap.to(ring, {
        scale: 1,
        borderColor: 'var(--color-ink-400)',
        backgroundColor: 'transparent',
        duration: 0.4,
        ease: 'expo.out',
      })
      gsap.to(dot, { scale: 1, duration: 0.3, ease: 'expo.out' })
    }

    const handleDown = () => gsap.to(ring, { scale: 0.85, duration: 0.2 })
    const handleUp = () => gsap.to(ring, { scale: 1, duration: 0.3 })

    document.addEventListener('pointerover', handleOver, { passive: true })
    document.addEventListener('pointerout', handleOut, { passive: true })
    document.addEventListener('pointerdown', handleDown, { passive: true })
    document.addEventListener('pointerup', handleUp, { passive: true })

    return () => {
      gsap.ticker.remove(render)
      document.removeEventListener('pointerover', handleOver)
      document.removeEventListener('pointerout', handleOut)
      document.removeEventListener('pointerdown', handleDown)
      document.removeEventListener('pointerup', handleUp)
      document.documentElement.removeAttribute('data-custom-cursor')
      gsap.killTweensOf([dot, ring])
      unsubscribe()
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] hidden lg:block">
      <div
        ref={ringRef}
        className="absolute -left-5 -top-5 flex size-10 items-center justify-center rounded-full border border-ink-400 opacity-0 will-change-transform"
      >
        {label && (
          <span className="text-[0.3rem] font-semibold uppercase tracking-[0.14em] text-paper">
            {label}
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        className="absolute -left-[3px] -top-[3px] size-1.5 rounded-full bg-paper opacity-0 will-change-transform"
      />
    </div>
  )
}
