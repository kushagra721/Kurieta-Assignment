import { useRef } from 'react'
import { ContactForm } from '../components/contact/ContactForm'
import { Reveal } from '../components/motion/Reveal'
import { SplitHeading } from '../components/motion/SplitHeading'
import { ACT } from '../components/three/stageState'
import { Accent } from '../components/ui/Accent'
import { SectionLabel } from '../components/ui/SectionLabel'
import { SITE } from '../data/site'
import { useStageAct } from '../hooks/useStageAct'

/**
 * Section 05 — the invitation.
 *
 * The ask is kept short and the form is kept honest: four fields, one of them
 * optional, and a direct email for anyone who would rather not fill anything
 * in.
 *
 * This is also the stage's closing beat: the camera arrives back at the form
 * the visitor met in the hero, no longer turbulent. The page ends where it
 * opened, which is what makes the scroll read as one journey rather than a
 * sequence of sections.
 */
export function Contact() {
  const sectionRef = useRef<HTMLElement>(null)

  useStageAct(ACT.CONTACT, sectionRef, { start: 'top 75%', end: 'bottom top' })

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="section-y relative"
    >
      <div className="shell">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Reveal>
              <SectionLabel index="05">Contact</SectionLabel>
            </Reveal>

            <SplitHeading as="h2" id="contact-heading" className="type-h1 mt-8 max-w-[11ch]">
              Start a <Accent trailing=".">conversation</Accent>
            </SplitHeading>

            <Reveal as="p" className="type-lead mt-8 max-w-[40ch]">
              Tell us what you are trying to move. If we are the right partner we will say so
              quickly — and if we are not, we will say that just as quickly.
            </Reveal>

            <div className="mt-10 space-y-6">
              <Reveal>
                <p className="type-meta mb-2">New business</p>
                <a
                  href={`mailto:${SITE.newBusinessEmail}`}
                  className="group inline-flex text-lg font-medium"
                >
                  <span className="bg-gradient-to-r from-signal-400 to-spark-500 bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 ease-out-expo group-hover:bg-[length:100%_1px]">
                    {SITE.newBusinessEmail}
                  </span>
                </a>
              </Reveal>
              <Reveal>
                <p className="type-meta mb-2">General</p>
                <a href={`mailto:${SITE.email}`} className="group inline-flex text-lg font-medium">
                  <span className="bg-gradient-to-r from-signal-400 to-spark-500 bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 ease-out-expo group-hover:bg-[length:100%_1px]">
                    {SITE.email}
                  </span>
                </a>
              </Reveal>
            </div>

            {/* Breathing room that lets the stage's closing form sit in the
                column rather than behind the copy. */}
            <div aria-hidden="true" className="hidden h-56 lg:block" />
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <ContactForm />
            </Reveal>
          </div>
        </div>
      </div>

      <span
        aria-hidden="true"
        className="glow-signal pointer-events-none absolute -left-1/4 bottom-0 -z-10 size-[min(90vw,40rem)] opacity-40"
      />
    </section>
  )
}
