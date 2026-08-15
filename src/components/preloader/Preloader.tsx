import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { EASE, gsap } from '../../animations/motion'
import { useExperience } from '../../hooks/useExperience'
import { startScroll, stopScroll } from '../../lib/smoothScroll'
import { Wordmark } from '../ui/Wordmark'

/** Hard ceiling. The preloader is a moment of brand, never a toll gate. */
const MAX_DURATION = 0.7
/** Longest we will wait on webfonts before leaving anyway. */
const FONT_WAIT_CAP = 500
const REDUCED_DURATION = 0.25

/**
 * The opening beat.
 *
 * Three rules, taken straight from the brief:
 *  1. It must be fast. The counter is capped at ~1.15s and races the real
 *     font-loading promise — whichever finishes last wins, so it is never
 *     artificially slow *or* gone before the type has swapped in.
 *  2. It must carry the brand. The mark draws itself: the two-tone sphere
 *     lands first, then the wordmark rises to meet it.
 *  3. It must not cut. The panel lifts on a clip-path while the hero's own
 *     entrance is already running underneath — the two overlap by ~0.4s, so
 *     the join is a dissolve, not a switch.
 */
export function Preloader() {
  const containerRef = useRef<HTMLDivElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const [dismissed, setDismissed] = useState(false)
  const { setReady, allowMotion } = useExperience()

  useGSAP(
    () => {
      stopScroll()

      const finish = () => {
        setReady()
        startScroll()
        // Unmount only after the exit has fully played, so the overlay stops
        // costing a composited layer for the rest of the session.
        setDismissed(true)
      }

      if (!allowMotion) {
        const timer = window.setTimeout(finish, REDUCED_DURATION * 1000)
        return () => window.clearTimeout(timer)
      }

      const progress = { value: 0 }
      const timeline = gsap.timeline()

      timeline
        .from('[data-preloader-sphere]', {
          scale: 0,
          duration: 0.5,
          ease: 'back.out(2.2)',
        })
        .from(
          '[data-preloader-mark]',
          { yPercent: 110, duration: 0.62, ease: EASE.out },
          '-=0.36',
        )
        .from('[data-preloader-meta]', { opacity: 0, duration: 0.45 }, '-=0.45')
        .to(
          progress,
          {
            value: 100,
            duration: MAX_DURATION,
            ease: 'power2.inOut',
            onUpdate: () => {
              const value = Math.round(progress.value)
              if (counterRef.current) counterRef.current.textContent = String(value).padStart(3, '0')
              if (barRef.current) barRef.current.style.transform = `scaleX(${value / 100})`
            },
          },
          0,
        )

      // Race the animation against real readiness. `document.fonts.ready`
      // resolves once Archivo and Instrument Serif have swapped in — exiting
      // before that would reflow the hero headline the instant it appears.
      //
      // The wait is capped. Both faces are preloaded so they are normally
      // ready first, but on a bad connection a font must never be allowed to
      // hold the whole page hostage behind a loading screen.
      const fontsReady = Promise.race([
        document.fonts?.ready ?? Promise.resolve(),
        new Promise((resolve) => window.setTimeout(resolve, FONT_WAIT_CAP)),
      ])
      const animationDone = new Promise<void>((resolve) => {
        timeline.eventCallback('onComplete', resolve)
      })

      let exit: gsap.core.Timeline | null = null

      Promise.all([fontsReady, animationDone]).then(() => {
        exit = gsap
          .timeline({ onComplete: finish })
          // Everything leaves together — leaving the corner meta behind would
          // have it hanging over the hero as the panel wipes away.
          .to('[data-preloader-inner], [data-preloader-meta]', {
            yPercent: -14,
            opacity: 0,
            duration: 0.45,
            ease: 'power2.in',
            stagger: 0.04,
          })
          .to(
            containerRef.current,
            {
              clipPath: 'inset(0% 0% 100% 0%)',
              duration: 0.8,
              ease: EASE.inOut,
              // Hand off to the hero before the panel has finished leaving.
              onStart: setReady,
            },
            '-=0.28',
          )
      })

      return () => {
        timeline.kill()
        exit?.kill()
        startScroll()
      }
    },
    { scope: containerRef, dependencies: [allowMotion] },
  )

  if (dismissed) return null

  return (
    <div
      ref={containerRef}
      // Announced as busy so assistive tech knows the page is still arriving.
      role="status"
      aria-live="polite"
      aria-label="Loading Kurieta"
      className="fixed inset-0 z-[110] flex flex-col justify-between bg-ink-950 px-[var(--gutter)] py-8 sm:py-12"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
    >
      <div data-preloader-meta className="type-meta flex justify-between">
        <span>Kurieta</span>
        <span className="hidden sm:inline">Strategy · Creativity · Technology</span>
      </div>

      <div data-preloader-inner className="flex flex-col items-center gap-8">
        <div className="line-mask">
          <div data-preloader-mark>
            <Wordmark className="text-[clamp(3rem,13vw,8rem)]" />
          </div>
        </div>

        <div className="flex w-full max-w-[22rem] items-center gap-4">
          <span
            ref={counterRef}
            className="type-meta tabular w-10 text-paper"
            aria-hidden="true"
          >
            000
          </span>
          <span className="relative h-px flex-1 bg-ink-700">
            <span
              ref={barRef}
              className="absolute inset-0 origin-left bg-paper"
              style={{ transform: 'scaleX(0)' }}
            />
          </span>
        </div>
      </div>

      <div data-preloader-meta className="type-meta text-center sm:text-left">
        Preparing the experience
      </div>

      {/* The sphere from the mark, blown up as the loading state itself. */}
      <span
        data-preloader-sphere
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[min(60vw,34rem)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'linear-gradient(120deg, var(--color-signal-500) 0 48%, var(--color-spark-500) 52% 100%)',
        }}
      />
    </div>
  )
}
