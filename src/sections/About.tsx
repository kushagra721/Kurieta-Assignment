import { useRef } from 'react'
import { Parallax } from '../components/motion/Parallax'
import { Reveal } from '../components/motion/Reveal'
import { SplitHeading } from '../components/motion/SplitHeading'
import { ACT } from '../components/three/stageState'
import { Accent } from '../components/ui/Accent'
import { SectionLabel } from '../components/ui/SectionLabel'
import { useStageAct } from '../hooks/useStageAct'

const PILLARS = [
  {
    index: '01',
    title: 'Partnership',
    body: 'We embed rather than present. Your team keeps ownership; we bring the missing capability and the outside perspective that comes with it.',
  },
  {
    index: '02',
    title: 'Thinking',
    body: 'Strategy, creative and engineering argue in the same room, early. The answer gets better before anyone has built the wrong thing.',
  },
  {
    index: '03',
    title: 'Results',
    body: 'Craft is the method, not the outcome. Every engagement is anchored to a number the business already cares about.',
  },
]

/**
 * Section 02 — the Kurieta story.
 *
 * Editorial rather than corporate: an asymmetric grid, a statement given the
 * full width it deserves, and supporting copy set as a column of a magazine
 * spread. The type does the storytelling; motion only paces the reading.
 *
 * Behind it, the stage flies from the hero's core to the story act's knotted
 * band — one continuous surface with no join, which is the argument this
 * section is making in words.
 */
export function About() {
  const sectionRef = useRef<HTMLElement>(null)

  useStageAct(ACT.STORY, sectionRef)

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="section-y relative overflow-hidden"
    >
      <div className="shell">
        <Reveal>
          <SectionLabel index="01">About Kurieta</SectionLabel>
        </Reveal>

        <div className="mt-12 grid gap-x-8 gap-y-12 lg:mt-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SplitHeading as="h2" id="about-heading" className="type-h1">
              Not another agency. An <Accent>extension</Accent> of your team.
            </SplitHeading>
          </div>

          {/* Set beside the statement rather than under it — the asymmetry is
              what makes the spread read as editorial instead of a hero clone. */}
          <div className="space-y-6 lg:col-span-4 lg:col-start-9 lg:pt-3">
            <Reveal as="p" className="type-lead">
              Kurieta is a boutique consulting, branding, marketing and technology company. We help
              businesses build stronger brands, accelerate growth, and create advantages that last
              longer than a campaign cycle.
            </Reveal>
            <Reveal as="p" className="type-body" delay={0.05}>
              Traditional agencies deliver to you. We work alongside you — sitting inside the
              problem, arguing for the harder answer, and staying long enough to see whether it
              worked. That is a different relationship, and it produces a different quality of
              decision.
            </Reveal>
            <Reveal as="p" className="type-body" delay={0.1}>
              We serve startups, growing businesses and established organisations across a wide
              range of industries — strengthening market presence, improving operational efficiency
              and scaling with confidence.
            </Reveal>
          </div>
        </div>

        {/* The three beliefs, laid out as an editorial rule-separated table. */}
        <div className="mt-20 lg:mt-32">
          <ul className="grid gap-px overflow-hidden border-y border-[var(--rule)] bg-[var(--rule)] md:grid-cols-3">
            {PILLARS.map((pillar, index) => (
              <li key={pillar.title} className="bg-ink-950">
                <Reveal className="flex h-full flex-col gap-4 p-7 lg:p-9" delay={index * 0.06}>
                  <span className="type-meta tabular text-signal-300">{pillar.index}</span>
                  <h3 className="type-h3">{pillar.title}</h3>
                  <p className="type-body max-w-[38ch] text-ink-300">{pillar.body}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Depth: a slow-drifting field of brand light behind the editorial grid.
          Purely decorative, so it is hidden from assistive tech and skipped on
          low-tier devices by the Parallax component itself. */}
      <Parallax
        amount={22}
        className="pointer-events-none absolute -right-1/4 top-1/3 -z-10 hidden lg:block"
      >
        <div aria-hidden="true" className="glow-signal size-[38rem] opacity-40" />
      </Parallax>
    </section>
  )
}
