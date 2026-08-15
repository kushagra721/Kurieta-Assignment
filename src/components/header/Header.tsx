import { useCallback, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger, gsap } from '../../animations/motion'
import { NAV_ITEMS, SITE } from '../../data/site'
import { useExperience } from '../../hooks/useExperience'
import { scrollTo } from '../../lib/smoothScroll'
import { Button } from '../ui/Button'
import { Wordmark } from '../ui/Wordmark'
import { MobileMenu } from './MobileMenu'
import { NavLink } from './NavLink'

/**
 * Overlay header.
 *
 * Scroll behaviour is driven by a single ScrollTrigger writing directly to
 * GSAP — not React state — because re-rendering the header on every scroll
 * frame is exactly the kind of waste that shows up as jank in a WebGL page.
 * It hides on the way down (the content is the point) and returns instantly on
 * the way up, picking up a blur and a hairline once it is over content.
 */
export function Header() {
  const headerRef = useRef<HTMLElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const { isReady, allowMotion } = useExperience()

  const handleNavigate = useCallback((href: string) => {
    setMenuOpen(false)
    scrollTo(href)
  }, [])

  useGSAP(
    () => {
      const header = headerRef.current
      if (!header) return

      // Entrance: the header arrives with the hero, after the preloader.
      if (isReady && allowMotion) {
        gsap.from(header, { yPercent: -100, duration: 1, ease: 'expo.out', delay: 0.1 })
      }

      const shell = header.querySelector('[data-header-shell]')
      const showHeader = gsap.quickTo(header, 'yPercent', { duration: 0.45, ease: 'power3.out' })

      const trigger = ScrollTrigger.create({
        start: 'top -80',
        end: 'max',
        onUpdate: (self) => {
          const scrolledPastHero = self.scroll() > 80
          gsap.to(shell, {
            backgroundColor: scrolledPastHero ? 'rgba(5, 7, 14, 0.62)' : 'rgba(5, 7, 14, 0)',
            borderColor: scrolledPastHero ? 'var(--rule)' : 'transparent',
            backdropFilter: scrolledPastHero ? 'blur(14px)' : 'blur(0px)',
            duration: 0.35,
            overwrite: 'auto',
          })

          // Never hide the header while the menu is open or near the top.
          const shouldHide = self.direction === 1 && scrolledPastHero && !menuOpen
          showHeader(shouldHide ? -100 : 0)
        },
      })

      return () => trigger.kill()
    },
    { dependencies: [isReady, allowMotion, menuOpen] },
  )

  return (
    <>
      <a
        href="#main"
        className="sr-only-focusable fixed left-4 top-4 z-[130] rounded-full bg-paper px-5 py-2.5 text-sm font-semibold text-ink-950"
      >
        Skip to content
      </a>

      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-[90] will-change-transform"
      >
        <div
          data-header-shell
          className="border-b border-transparent"
          style={{ backgroundColor: 'rgba(5, 7, 14, 0)' }}
        >
          <div className="shell flex h-[var(--header-h)] items-center justify-between gap-6">
            <a
              href="#hero"
              onClick={(event) => {
                event.preventDefault()
                handleNavigate('#hero')
              }}
              aria-label={`${SITE.name} — back to top`}
              className="relative z-10 -m-2 p-2"
            >
              <Wordmark className="text-2xl lg:text-[1.75rem]" />
            </a>

            <nav aria-label="Primary" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <NavLink item={item} onNavigate={handleNavigate} />
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex items-center gap-3">
              {/* Visibility is gated on a wrapper rather than a `hidden`
                  utility on the Button: the Button always carries
                  `inline-flex`, and two display utilities on one element are
                  resolved by stylesheet order, not attribute order. */}
              <div className="hidden md:block">
                <Button
                  as="a"
                  href="#contact"
                  variant="primary"
                  withArrow
                  className="text-[0.8125rem]"
                  onClick={(event) => {
                    event.preventDefault()
                    handleNavigate('#contact')
                  }}
                >
                  Start a conversation
                </Button>
              </div>

              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                className="relative z-10 flex size-11 items-center justify-center rounded-full border border-ink-700 transition-colors duration-200 hover:border-ink-400 lg:hidden"
              >
                <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
                <span aria-hidden="true" className="relative block h-2.5 w-5">
                  <span
                    className="absolute left-0 block h-px w-full bg-paper transition-transform duration-300 ease-out-quint"
                    style={{
                      transform: menuOpen
                        ? 'translateY(5px) rotate(45deg)'
                        : 'translateY(0) rotate(0)',
                    }}
                  />
                  <span
                    className="absolute bottom-0 left-0 block h-px w-full bg-paper transition-transform duration-300 ease-out-quint"
                    style={{
                      transform: menuOpen
                        ? 'translateY(-5px) rotate(-45deg)'
                        : 'translateY(0) rotate(0)',
                    }}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} onNavigate={handleNavigate} />
    </>
  )
}
