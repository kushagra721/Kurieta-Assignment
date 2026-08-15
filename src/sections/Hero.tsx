import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { ArrowDown } from 'lucide-react'
import { EASE, SCRUB, ScrollTrigger, gsap } from '../animations/motion'
import { SplitHeading } from '../components/motion/SplitHeading'
import { Accent } from '../components/ui/Accent'
import { Button } from '../components/ui/Button'
import { firePulse, heroSceneState } from '../components/three/sceneState'
import { useExperience } from '../hooks/useExperience'
import { scrollTo } from '../lib/smoothScroll'

// The WebGL runtime is ~450KB of the bundle. Splitting it here means the
// headline, CTAs and layout are interactive while Three.js is still arriving.
const HeroScene = lazy(() => import('../components/three/HeroScene'))

/**
 * Section 01 — the opening scene.
 *
 * The 3D core sits behind the type rather than beside it, with the headline
 * knocked through the middle of the frame: the visitor reads the promise and
 * sees the craft in the same glance.
 */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const [sceneActive, setSceneActive] = useState(true)
  const [sceneMounted, setSceneMounted] = useState(false)
  const { isReady, allowMotion, allow3D } = useExperience()

  // Mount WebGL only after the preloader has handed off, so the two never
  // compete for the main thread during the most fragile moment of the load.
  useEffect(() => {
    if (!isReady || !allow3D) return
    const id = window.setTimeout(() => setSceneMounted(true), 120)
    return () => window.clearTimeout(id)
  }, [isReady, allow3D])

  useGSAP(
    () => {
      const section = sectionRef.current
      if (!section) return

      // Feed scroll progress to the render loop, and stop rendering entirely
      // once the hero has left the viewport.
      const progress = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        scrub: SCRUB,
        onUpdate: (self) => {
          heroSceneState.scroll = self.progress
        },
        onToggle: (self) => setSceneActive(self.isActive || self.progress < 1),
      })

      if (!allowMotion) return () => progress.kill()

      // Content parallaxes up faster than the scroll, so the hero feels like
      // it is being left behind rather than pushed off.
      const drift = gsap.to('[data-hero-content]', {
        yPercent: -18,
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom 20%',
          scrub: SCRUB,
        },
      })

      return () => {
        progress.kill()
        drift.scrollTrigger?.kill()
        drift.kill()
      }
    },
    { scope: sectionRef, dependencies: [allowMotion] },
  )

  // Entrance for everything that is not the headline (the headline runs its
  // own line-by-line reveal).
  useGSAP(
    () => {
      if (!isReady || !allowMotion) return
      gsap.from('[data-hero-fade]', {
        opacity: 0,
        y: 22,
        duration: 1,
        ease: EASE.out,
        stagger: 0.09,
        delay: 0.45,
      })
    },
    { scope: sectionRef, dependencies: [isReady, allowMotion] },
  )

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-heading"
      onPointerDown={firePulse}
      className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden pb-10 pt-[calc(var(--header-h)+2rem)] sm:pb-14"
    >
      {/* Instant atmosphere: this gradient is painted from the CSS bundle, so
          the frame is never empty while the 3D chunk downloads. */}
      <div
        aria-hidden="true"
        className="glow-signal pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[min(120vw,60rem)] -translate-x-1/2 -translate-y-1/2 opacity-70"
      />

      {allow3D && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          {sceneMounted && (
            <Suspense fallback={null}>
              <HeroScene active={sceneActive} />
            </Suspense>
          )}
        </div>
      )}

      {/* Legibility scrim. The type must win against a live scene, so the
          ground is darkened exactly where the copy sits — from the left on
          desktop, from the bottom on portrait — rather than dimming the whole
          canvas and losing the depth. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent lg:bg-gradient-to-r lg:from-ink-950 lg:via-ink-950/55 lg:to-transparent"
      />

      <div data-hero-content className="shell relative flex flex-1 flex-col justify-end gap-10">
        <div className="flex flex-1 flex-col justify-center gap-7 pt-8">
          <p data-hero-fade className="type-meta">
            Strategy<span className="text-spark-500"> · </span>Creativity
            <span className="text-spark-500"> · </span>Technology
          </p>

          <SplitHeading
            as="h1"
            id="hero-heading"
            trigger="ready"
            delay={0.15}
            className="type-display max-w-[13ch] lg:max-w-[10ch]"
          >
            Where strategy becomes <Accent trailing=".">advantage</Accent>
          </SplitHeading>
        </div>

        <div className="flex flex-col gap-8 border-t border-[var(--rule)] pt-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <p data-hero-fade className="type-lead max-w-[52ch]">
            Kurieta is a boutique consulting, branding, marketing and technology partner. We work as
            an extension of your team — turning strategic thinking, creative excellence and
            cutting-edge technology into outcomes you can measure.
          </p>

          <div className="flex flex-col gap-5 lg:items-end">
            <div data-hero-fade className="flex flex-wrap items-center gap-3">
              <Button
                as="a"
                href="#contact"
                withArrow
                onClick={(event) => {
                  event.preventDefault()
                  scrollTo('#contact')
                }}
              >
                Start a conversation
              </Button>
              <Button
                as="a"
                href="#work"
                variant="outline"
                onClick={(event) => {
                  event.preventDefault()
                  scrollTo('#work')
                }}
              >
                See the work
              </Button>
            </div>

            <button
              data-hero-fade
              type="button"
              onClick={() => scrollTo('#about')}
              className="group flex items-center gap-3 self-start py-1.5 text-ink-300 transition-colors duration-200 hover:text-paper lg:self-end"
            >
              <span className="type-meta">Scroll to explore</span>
              <span className="flex size-8 items-center justify-center rounded-full border border-ink-700 transition-colors duration-200 group-hover:border-ink-400">
                <ArrowDown aria-hidden="true" className="size-3.5 animate-bounce" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
