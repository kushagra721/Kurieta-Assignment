import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { SCRUB, gsap } from '../animations/motion'
import { Reveal } from '../components/motion/Reveal'
import { SplitHeading } from '../components/motion/SplitHeading'
import { ACT } from '../components/three/stageState'
import { Accent } from '../components/ui/Accent'
import { SectionLabel } from '../components/ui/SectionLabel'
import { PROCESS_STEPS } from '../data/process'
import { useExperience } from '../hooks/useExperience'
import { useStageAct } from '../hooks/useStageAct'

/**
 * Section 05 — how the partnership actually runs.
 *
 * A sticky intro column holds the framing while the steps move past it, and a
 * rail on the left fills as the visitor descends. The rail is the whole idea:
 * it makes a five-item list feel like a journey with a position in it, using
 * one scrubbed `scaleY` and nothing else.
 */
export function Process() {
  const sectionRef = useRef<HTMLElement>(null)
  const railRef = useRef<HTMLSpanElement>(null)
  const { allowMotion } = useExperience()

  // The stage answers this section with a climbing double helix — two strands
  // on one axis, which is the "with your people rather than at them" argument.
  useStageAct(ACT.PROCESS, sectionRef)

  useGSAP(
    () => {
      const rail = railRef.current
      const list = sectionRef.current?.querySelector('[data-process-list]')
      if (!rail || !list || !allowMotion) return

      const tween = gsap.fromTo(
        rail,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: list,
            start: 'top 65%',
            end: 'bottom 75%',
            scrub: SCRUB,
          },
        },
      )

      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    },
    { scope: sectionRef, dependencies: [allowMotion] },
  )

  return (
    <section ref={sectionRef} id="process" aria-labelledby="process-heading" className="section-y">
      <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)]">
            <Reveal>
              <SectionLabel index="04">How we work</SectionLabel>
            </Reveal>
            <SplitHeading as="h2" id="process-heading" className="type-h1 mt-8 max-w-[11ch]">
              Inside the <Accent trailing=".">team</Accent>
            </SplitHeading>
            <Reveal as="p" className="type-body mt-8 max-w-[38ch]">
              Five stages, run with your people rather than at them. Each one ends with something
              your team can use whether we continue together or not.
            </Reveal>
          </div>
        </div>

        <div className="relative lg:col-span-7 lg:col-start-6">
          {/* The rail: an unfilled track with a scrubbed fill on top. */}
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 top-0 w-px bg-ink-800 sm:left-1"
          >
            <span
              ref={railRef}
              className="absolute inset-0 origin-top bg-gradient-to-b from-signal-500 to-spark-500"
              style={{ transform: 'scaleY(0)' }}
            />
          </span>

          <ol data-process-list className="space-y-14 pl-8 sm:pl-12 lg:space-y-20">
            {PROCESS_STEPS.map((step) => (
              <li key={step.index}>
                <Reveal stagger>
                  <p className="type-meta tabular text-signal-300">{step.index}</p>
                  <h3 className="type-h2 mt-3">{step.title}</h3>
                  <p className="type-body mt-4 max-w-[46ch]">{step.description}</p>
                  <p className="type-meta mt-5 normal-case tracking-[0.08em] text-ink-400">
                    Deliverable — {step.artefact}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
