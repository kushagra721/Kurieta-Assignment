import { useEffect, useRef, useState } from 'react'

/**
 * Fires once when an element first approaches the viewport.
 *
 * Used to defer expensive mounts (the contact-section WebGL flourish, the
 * stats counters) until they are actually about to be seen — the cheapest
 * performance win available on a long scrolling page.
 */
export function useInViewOnce<T extends Element>(rootMargin = '25%') {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element || inView) return

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [inView, rootMargin])

  return [ref, inView] as const
}
