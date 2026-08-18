import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { SCRUB, ScrollTrigger, gsap } from '../animations/motion'
import { Reveal } from '../components/motion/Reveal'
import { SplitHeading } from '../components/motion/SplitHeading'
import { CaseCard } from '../components/work/CaseCard'
import { ACT, stage } from '../components/three/stageState'
import { Accent } from '../components/ui/Accent'
import { SectionLabel } from '../components/ui/SectionLabel'
import { CASE_STUDIES } from '../data/work'
import { useExperience } from '../hooks/useExperience'
import { useStageAct } from '../hooks/useStageAct'

/**
 * Section 04 — the work, browsed sideways.
 *
 * On desktop the section pins and vertical scroll drives the gallery
 * horizontally: the visitor keeps using the gesture they were already using,
 * and the change of axis makes the portfolio feel like a different room. The
 * track length is measured from the DOM rather than hard-coded, so adding a
 * sixth case study needs no arithmetic.
 *
 * Below the pin breakpoint this collapses to an ordinary vertical list —
 * horizontal pinning on a touch device fights the user's scroll and is the
 * fastest way to make a beautiful page feel broken.
 */
export function Work() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const { allowMotion } = useExperience()

  // The section is pinned for a long scroll, so it claims the stage early and
  // holds it until the pin releases.
  useStageAct(ACT.WORK, sectionRef, { start: 'top 75%', end: 'bottom 25%' })

  useGSAP(
    () => {
      const section = sectionRef.current
      const track = trackRef.current
      if (!section || !track || !allowMotion) return

      const media = gsap.matchMedia()

      media.add('(min-width: 1024px)', () => {
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 96)

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${distance()}`,
            scrub: SCRUB,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressRef.current) {
                progressRef.current.style.transform = `scaleX(${self.progress})`
              }
              // The 3D wall behind the cards travels on exactly the same
              // value, so the two galleries are one gallery at two depths.
              stage.gallery = self.progress
            },
          },
        })

        timeline.to(track, { x: () => -distance(), ease: 'none' })

        return () => timeline.scrollTrigger?.kill()
      })

      // Fonts and the generated SVGs settle after first paint; re-measure once.
      const refresh = () => ScrollTrigger.refresh()
      document.fonts?.ready.then(refresh).catch(() => {})

      return () => media.revert()
    },
    { scope: sectionRef, dependencies: [allowMotion] },
  )

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-labelledby="work-heading"
      className="relative overflow-hidden py-[var(--section-y)] lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:py-0"
    >
      <div className="shell">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Reveal>
              <SectionLabel index="03">Selected work</SectionLabel>
            </Reveal>
            <SplitHeading as="h2" id="work-heading" className="type-h1 mt-8 max-w-[14ch]">
              Problems worth <Accent trailing=".">solving</Accent>
            </SplitHeading>
          </div>

          <Reveal as="p" className="type-body max-w-[36ch] lg:pb-3">
            Illustrative engagements built for this brief — each one shaped around a business
            outcome rather than a deliverable list.
          </Reveal>
        </div>
      </div>

      <div className="mt-12 lg:mt-16">
        <ul
          ref={trackRef}
          className="flex flex-col gap-6 px-[var(--gutter)] lg:w-max lg:flex-row lg:gap-8 lg:will-change-transform"
        >
          {CASE_STUDIES.map((study, index) => (
            <li
              key={study.id}
              // Hovering or tabbing to a card lights its counterpart on the 3D
              // wall. Focus is wired alongside pointer so the link survives
              // keyboard browsing, which is where most "interactive" galleries
              // quietly stop working.
              onPointerEnter={() => {
                stage.caseIndex = index
              }}
              onPointerLeave={() => {
                stage.caseIndex = -1
              }}
              onFocusCapture={() => {
                stage.caseIndex = index
              }}
              onBlurCapture={() => {
                stage.caseIndex = -1
              }}
              className="h-[26rem] w-full shrink-0 sm:h-[30rem] lg:h-[clamp(24rem,58vh,34rem)] lg:w-[clamp(22rem,32vw,30rem)]"
            >
              <CaseCard study={study} />
            </li>
          ))}
        </ul>
      </div>

      {/* Scroll position within the gallery, so the horizontal move never feels
          like the page has lost its place. */}
      <div className="shell mt-10 hidden items-center gap-5 lg:flex">
        <span className="type-meta shrink-0">
          Scroll to browse
          <span className="sr-only"> — the gallery moves horizontally as you scroll</span>
        </span>
        <span className="relative h-px flex-1 bg-ink-700">
          <span
            ref={progressRef}
            aria-hidden="true"
            className="absolute inset-0 origin-left bg-paper"
            style={{ transform: 'scaleX(0)' }}
          />
        </span>
        <span className="type-meta tabular shrink-0">{CASE_STUDIES.length} projects</span>
      </div>
    </section>
  )
}
