import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '../animations/motion'

/**
 * Lenis lifecycle, owned by a module singleton.
 *
 * A singleton is the right shape here: there is exactly one scroller on the
 * page, and header links, the back-to-top control and the preloader all need
 * to command it without prop-drilling a ref through the tree.
 *
 * Lenis is driven by GSAP's ticker rather than its own rAF loop so that
 * scroll position, ScrollTrigger and every timeline advance on the *same*
 * frame. Running two rAF loops is the classic source of one-frame jitter
 * between pinned 3D and DOM content.
 */

let instance: Lenis | null = null
let tickerCallback: ((time: number) => void) | null = null

export function initSmoothScroll(): Lenis | null {
  if (instance) return instance

  instance = new Lenis({
    duration: 1.05,
    // Exponential ease-out: matches the expo.out curve used across GSAP.
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.8,
    // Native momentum on touch feels better than emulated smoothing and
    // costs nothing on the main thread.
    syncTouch: false,
  })

  instance.on('scroll', ScrollTrigger.update)

  if (import.meta.env.DEV) {
    // Handy for driving the page from the console / a screenshot harness.
    ;(window as unknown as { __lenis?: Lenis }).__lenis = instance
  }

  tickerCallback = (time: number) => instance?.raf(time * 1000)
  gsap.ticker.add(tickerCallback)
  // Without this, a long frame makes GSAP "catch up" and the scroll jumps.
  gsap.ticker.lagSmoothing(0)

  return instance
}

export function destroySmoothScroll() {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback)
    tickerCallback = null
  }
  instance?.destroy()
  instance = null
}

export function getSmoothScroll(): Lenis | null {
  return instance
}

/** Pauses scrolling (preloader, open mobile menu). */
export function stopScroll() {
  if (instance) instance.stop()
  else document.documentElement.classList.add('lenis-stopped')
}

export function startScroll() {
  if (instance) instance.start()
  else document.documentElement.classList.remove('lenis-stopped')
}

/**
 * Scrolls to a selector or offset. Falls back to native scrolling when Lenis
 * is not running (reduced motion), so navigation always works.
 */
export function scrollTo(target: string | number, options?: { immediate?: boolean }) {
  if (instance) {
    instance.scrollTo(target, {
      offset: 0,
      duration: options?.immediate ? 0 : 1.2,
      immediate: options?.immediate,
    })
    return
  }

  const top =
    typeof target === 'number'
      ? target
      : ((document.querySelector(target) as HTMLElement | null)?.getBoundingClientRect().top ?? 0) +
        window.scrollY

  window.scrollTo({ top, behavior: 'auto' })
}
