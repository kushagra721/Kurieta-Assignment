import { useEffect, useRef, useState } from 'react'
import { Reveal } from '../components/motion/Reveal'
import { SplitHeading } from '../components/motion/SplitHeading'
import { ServiceRow } from '../components/services/ServiceRow'
import { ACT, stage } from '../components/three/stageState'
import { Accent } from '../components/ui/Accent'
import { SectionLabel } from '../components/ui/SectionLabel'
import { SERVICES } from '../data/services'
import { useStageAct } from '../hooks/useStageAct'

/**
 * Section 03 — the range, as something to explore rather than scan.
 *
 * A grid of five icon cards would have told the visitor nothing they could not
 * guess. Instead each practice is a full-width row that has to be opened: the
 * headline is the invitation, the summary is the reward for hovering, and the
 * detail is the reward for committing. One row is open on arrival so the
 * pattern is self-evident and the section is never a wall of closed doors.
 *
 * The open row is also published to the 3D stage, which lights the matching
 * node in the constellation behind the type. That is the brief's "responds to
 * the user" requirement answered with the page's own content rather than a
 * generic cursor-follow — the scene knows what you are reading.
 */
export function Services() {
  const sectionRef = useRef<HTMLElement>(null)
  const [openId, setOpenId] = useState<string | null>(SERVICES[0].id)

  useStageAct(ACT.SERVICES, sectionRef)

  // A plain mutable write, not React state: the render loop reads this every
  // frame and re-rendering the WebGL tree to carry one integer would be absurd.
  useEffect(() => {
    stage.service = openId ? SERVICES.findIndex((service) => service.id === openId) : -1
  }, [openId])

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-heading"
      className="section-y relative"
    >
      <div className="shell">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div className="max-w-2xl">
            <Reveal>
              <SectionLabel index="02">What we do</SectionLabel>
            </Reveal>
            <SplitHeading as="h2" id="services-heading" className="type-h1 mt-8">
              Five practices, one <Accent trailing=".">brief</Accent>
            </SplitHeading>
          </div>

          <Reveal as="p" className="type-body max-w-[42ch] lg:pb-3">
            Most engagements start in one of these and end up drawing on three. They are separated
            here for clarity, never in the work.
          </Reveal>
        </div>

        <ul className="mt-14 border-t border-[var(--rule)] lg:mt-20">
          {SERVICES.map((service, index) => (
            <ServiceRow
              key={service.id}
              service={service}
              index={index}
              isOpen={openId === service.id}
              onToggle={() => setOpenId((current) => (current === service.id ? null : service.id))}
            />
          ))}
        </ul>
      </div>
    </section>
  )
}
