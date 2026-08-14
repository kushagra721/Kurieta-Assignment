import { useEffect } from 'react'
import { ScrollTrigger } from '../animations/motion'
import { destroySmoothScroll, initSmoothScroll } from '../lib/smoothScroll'

/**
 * Mounts smooth scrolling for the lifetime of the app.
 *
 * Smoothing is skipped entirely under `prefers-reduced-motion`: hijacking the
 * scrollbar is itself motion, and a user who asked for less of it should get
 * their operating system's scrolling untouched.
 */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return

    initSmoothScroll()

    // Web fonts and the 3D canvas both change layout after first paint;
    // ScrollTrigger needs to re-measure once they settle.
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh).catch(() => {})
    window.addEventListener('load', refresh)

    return () => {
      window.removeEventListener('load', refresh)
      destroySmoothScroll()
    }
  }, [enabled])
}
