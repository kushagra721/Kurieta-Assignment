import { useRef } from 'react'
import { Reveal } from '../components/motion/Reveal'
import { ACT } from '../components/three/stageState'
import { CountUp } from '../components/ui/CountUp'
import { Marquee } from '../components/ui/Marquee'
import { SECTORS, STATS } from '../data/process'
import { useStageAct } from '../hooks/useStageAct'

/**
 * The credibility beat before the ask.
 *
 * Two deliberate calls here. First, the sector marquee runs words instead of
 * borrowed client logos — putting real companies' marks on a speculative build
 * would be a misrepresentation, and the industries carry the same signal
 * honestly. Second, the figures are labelled as illustrative in visible copy,
 * not buried: a hiring exercise is not a place to invent a track record.
 */
export function Trust() {
  const sectionRef = useRef<HTMLElement>(null)

  // Holds the process act rather than claiming one of its own — the helix is
  // still the right image for a credibility beat, and cutting the stage for a
  // stats strip would break the flight.
  useStageAct(ACT.PROCESS, sectionRef)

  return (
    <section
      ref={sectionRef}
      aria-labelledby="trust-heading"
      className="relative border-y border-[var(--rule)]"
    >
      <h2 id="trust-heading" className="sr-only">
        Reach and experience
      </h2>

      <div className="shell py-16 lg:py-20">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {STATS.map((stat, index) => (
            <Reveal key={stat.label} as="div" delay={index * 0.06}>
              <dt className="sr-only">{stat.label}</dt>
              <dd>
                <span className="type-display block text-[clamp(2.75rem,6vw,4.5rem)] leading-none">
                  <CountUp value={stat.value} suffix={stat.suffix} />
                </span>
                <span className="type-meta mt-4 block">{stat.label}</span>
              </dd>
            </Reveal>
          ))}
        </dl>

        <Reveal as="p" className="type-meta mt-12 normal-case tracking-[0.06em] text-ink-400">
          Figures shown are illustrative placeholders for this design exercise, not verified
          company metrics.
        </Reveal>
      </div>

      <div className="border-t border-[var(--rule)] py-6">
        <h3 className="sr-only">Industries served</h3>
        <Marquee
          items={SECTORS}
          duration={56}
          separator="·"
          itemClassName="type-meta text-ink-300"
        />
      </div>
    </section>
  )
}
