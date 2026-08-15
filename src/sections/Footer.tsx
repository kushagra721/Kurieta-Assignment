import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { ArrowUp } from 'lucide-react'
import { SCRUB, gsap } from '../animations/motion'
import { Reveal } from '../components/motion/Reveal'
import { Wordmark } from '../components/ui/Wordmark'
import { NAV_ITEMS, SITE, SOCIAL_LINKS } from '../data/site'
import { useExperience } from '../hooks/useExperience'
import { useMagnetic } from '../hooks/useMagnetic'
import { scrollTo } from '../lib/smoothScroll'

/**
 * The closing beat.
 *
 * The page ends on the mark itself, set at the largest size it appears
 * anywhere on the site and revealed from behind a clipped edge as the last of
 * the page arrives. Everything practical — navigation, contact, socials, the
 * way back up — sits above it, so the final thing on screen is the brand and
 * nothing else.
 */
export function Footer() {
  const footerRef = useRef<HTMLElement>(null)
  const { allowMotion, hasFinePointer } = useExperience()
  const topButtonRef = useMagnetic<HTMLButtonElement>({
    enabled: hasFinePointer && allowMotion,
    strength: 0.4,
  })

  useGSAP(
    () => {
      const mark = footerRef.current?.querySelector('[data-footer-mark]')
      if (!mark || !allowMotion) return

      const tween = gsap.from(mark, {
        yPercent: 26,
        ease: 'none',
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: SCRUB,
        },
      })

      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    },
    { scope: footerRef, dependencies: [allowMotion] },
  )

  return (
    <footer ref={footerRef} className="relative overflow-hidden border-t border-[var(--rule)]">
      <div className="shell pb-10 pt-16 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="type-h3 max-w-[18ch]">
                Strategy. Creativity. Technology. Pointed at outcomes that matter.
              </p>
              <a
                href={`mailto:${SITE.email}`}
                className="type-meta mt-8 inline-block py-2 transition-colors duration-200 hover:text-paper"
              >
                {SITE.email}
              </a>
            </Reveal>
          </div>

          <nav aria-label="Footer" className="lg:col-span-3 lg:col-start-7">
            <h2 className="type-meta mb-5">Explore</h2>
            <ul className="space-y-1.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(event) => {
                      event.preventDefault()
                      scrollTo(item.href)
                    }}
                    className="group inline-flex items-center gap-3 py-1.5 text-ink-200 transition-colors duration-200 hover:text-paper"
                  >
                    <span className="type-meta tabular text-ink-400 transition-colors duration-200 group-hover:text-spark-500">
                      {item.index}
                    </span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3 lg:col-start-10">
            <h2 className="type-meta mb-5">Elsewhere</h2>
            <ul className="space-y-1.5">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-block min-w-6 py-1.5 text-ink-200 transition-colors duration-200 hover:text-paper"
                  >
                    {social.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col-reverse items-start justify-between gap-8 border-t border-[var(--rule)] pt-8 sm:flex-row sm:items-center">
          <p className="type-meta normal-case tracking-[0.06em] text-ink-400">
            © {new Date().getFullYear()} {SITE.name}. Concept build for a full-stack developer
            assignment.
          </p>

          <button
            ref={topButtonRef}
            type="button"
            onClick={() => scrollTo(0)}
            className="group flex items-center gap-3 rounded-full border border-ink-700 py-2 pl-5 pr-2 transition-colors duration-200 hover:border-ink-400"
          >
            <span className="type-meta transition-colors duration-200 group-hover:text-paper">
              Back to top
            </span>
            <span className="flex size-9 items-center justify-center rounded-full bg-paper text-ink-950">
              <ArrowUp
                aria-hidden="true"
                className="size-4 transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5"
              />
            </span>
          </button>
        </div>
      </div>

      {/* The final image: the mark, oversized, held at the bottom edge. */}
      <div className="pointer-events-none relative select-none overflow-hidden px-[var(--gutter)]">
        <div data-footer-mark className="translate-y-[12%]">
          <Wordmark className="block w-full text-[19vw]" />
        </div>
      </div>

      <span
        aria-hidden="true"
        className="glow-signal pointer-events-none absolute -bottom-1/2 left-1/2 -z-10 size-[min(120vw,60rem)] -translate-x-1/2 opacity-45"
      />
    </footer>
  )
}
