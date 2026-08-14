import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

/**
 * Single place where GSAP plugins are registered. Importing this module
 * anywhere guarantees the plugins exist exactly once.
 */
gsap.registerPlugin(ScrollTrigger, SplitText)

/**
 * The motion language, expressed once.
 *
 * Entrances use an expo-out family so elements arrive fast and settle slowly —
 * the "cinematic" part of the brief. Exits are shorter and use an in-curve,
 * because leaving should never cost the user time.
 */
export const EASE = {
  out: 'expo.out',
  outSoft: 'power3.out',
  inOut: 'power4.inOut',
  in: 'power2.in',
} as const

export const DURATION = {
  micro: 0.18,
  ui: 0.42,
  reveal: 0.9,
  cinematic: 1.4,
} as const

export const STAGGER = {
  chars: 0.016,
  words: 0.03,
  lines: 0.09,
  items: 0.07,
} as const

/** Default scrub value — ties motion to the scrollbar with a little inertia. */
export const SCRUB = 1

export { gsap, ScrollTrigger, SplitText }
