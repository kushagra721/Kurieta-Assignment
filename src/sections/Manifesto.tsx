import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { SCRUB, SplitText, gsap } from '../animations/motion'
import { ACT } from '../components/three/stageState'
import { useExperience } from '../hooks/useExperience'
import { useStageAct } from '../hooks/useStageAct'

/** Unlit and lit, kept in the same blue family so the sweep stays on brand. */
const DIM = '#28325a'
const LIT = '#f6f7fc'

const STATEMENT =
  'Successful businesses are built through meaningful partnerships, innovative thinking, and a relentless focus on delivering results that matter.'

/**
 * The belief strip — the one pinned moment in the first half of the page.
 *
 * The statement is dim on arrival and lights word by word as the visitor
 * scrolls, so reading pace and scroll pace become the same thing. This is the
 * only place on the site where scroll is taken over completely, and it is
 * deliberately short: the section pins for a single viewport height.
 *
 * Under reduced motion the words are simply rendered lit, with no pin at all.
 */
export function Manifesto() {
  const sectionRef = useRef<HTMLElement>(null)
  const textRef = useRef<HTMLParagraphElement>(null)
  const { allowMotion, tier } = useExperience()

  // Shares the story act with About: the band keeps turning behind the belief
  // strip rather than the stage cutting to something new mid-sentence.
  useStageAct(ACT.STORY, sectionRef)

  useGSAP(
    () => {
      const section = sectionRef.current
      const text = textRef.current
      if (!section || !text || !allowMotion) return

      const split = SplitText.create(text, { type: 'words', aria: 'auto' })

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=90%',
          scrub: SCRUB,
          // Pinning is expensive on low-powered devices; there the words still
          // light up, just tied to the section passing rather than held.
          pin: tier !== 'low',
          anticipatePin: 1,
        },
      })

      // Literal values, not `var(--…)`: GSAP interpolates a resolved colour
      // pair channel by channel, but handed an unresolved custom property it
      // takes a path of its own — which here swung the midpoint through a
      // teal that exists nowhere in this palette.
      timeline.fromTo(
        split.words,
        { color: DIM },
        { color: LIT, stagger: 0.35, ease: 'none' },
      )

      return () => {
        timeline.scrollTrigger?.kill()
        timeline.kill()
        split.revert()
      }
    },
    { scope: sectionRef, dependencies: [allowMotion, tier] },
  )

  return (
    <section
      ref={sectionRef}
      aria-labelledby="manifesto-heading"
      className="relative flex min-h-svh items-center overflow-hidden"
    >
      <div className="shell">
        <h2 id="manifesto-heading" className="type-meta mb-10 lg:mb-14">
          The belief
        </h2>
        <blockquote>
          {/* Set at display scale. A section that takes over the scroll has to
              earn it — at heading size this read as a caption someone had
              paused the page for. */}
          <p ref={textRef} className="type-h1 max-w-[18ch] text-balance lg:max-w-[19ch]">
            {STATEMENT}
          </p>
        </blockquote>
      </div>

      <span
        aria-hidden="true"
        className="glow-spark pointer-events-none absolute -bottom-1/3 left-1/2 -z-10 size-[min(90vw,44rem)] -translate-x-1/2 opacity-35"
      />
    </section>
  )
}
