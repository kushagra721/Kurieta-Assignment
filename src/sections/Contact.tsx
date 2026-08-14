import { Suspense, lazy } from 'react'
import { ContactForm } from '../components/contact/ContactForm'
import { Reveal } from '../components/motion/Reveal'
import { SplitHeading } from '../components/motion/SplitHeading'
import { Accent } from '../components/ui/Accent'
import { SectionLabel } from '../components/ui/SectionLabel'
import { SITE } from '../data/site'
import { useExperience } from '../hooks/useExperience'
import { useInViewOnce } from '../hooks/useInViewOnce'

const ContactFlourish = lazy(() => import('../components/three/ContactFlourish'))

/**
 * Section 05 — the invitation.
 *
 * The ask is kept short and the form is kept honest: four fields, one of them
 * optional, and a direct email for anyone who would rather not fill anything
 * in. The 3D echo beside it only mounts once the section is nearly in view.
 */
export function Contact() {
  const { allow3D, tier } = useExperience()
  const [flourishRef, flourishInView] = useInViewOnce<HTMLDivElement>('20%')

  // A second WebGL context is a real cost; it is spent only where there is
  // budget for it.
  const showFlourish = allow3D && tier !== 'low' && flourishInView

  return (
    <section id="contact" aria-labelledby="contact-heading" className="section-y relative">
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

            {/* The 3D flourish: reserved space so its arrival shifts nothing. */}
            <div
              ref={flourishRef}
              aria-hidden="true"
              className="pointer-events-none relative mt-12 hidden h-56 lg:block"
            >
              {showFlourish && (
                <Suspense fallback={null}>
                  <ContactFlourish />
                </Suspense>
              )}
            </div>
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
