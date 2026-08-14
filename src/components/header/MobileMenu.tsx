import { useEffect, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { EASE, gsap } from '../../animations/motion'
import { NAV_ITEMS, SITE, SOCIAL_LINKS } from '../../data/site'
import { useExperience } from '../../hooks/useExperience'
import { startScroll, stopScroll } from '../../lib/smoothScroll'

interface MobileMenuProps {
  open: boolean
  onClose: () => void
  onNavigate: (href: string) => void
}

const FOCUSABLE = 'a[href], button:not([disabled])'

/**
 * Full-screen navigation for tablet and phone.
 *
 * Treated as a modal dialog rather than a dropdown: scrolling behind it is
 * locked, Escape closes it, focus is trapped inside while it is open and
 * returned to the toggle on close. The panel itself wipes in on a clip-path
 * and the links stagger up behind it — the same motion vocabulary as the
 * preloader, so the site feels like one piece.
 */
export function MobileMenu({ open, onClose, onNavigate }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  const { allowMotion } = useExperience()

  useGSAP(
    () => {
      const panel = panelRef.current
      if (!panel) return

      if (!allowMotion) {
        gsap.set(panel, { autoAlpha: open ? 1 : 0, clipPath: 'none' })
        gsap.set('[data-menu-item]', { autoAlpha: 1, y: 0 })
        return
      }

      if (open) {
        gsap
          .timeline()
          .set(panel, { autoAlpha: 1 })
          .fromTo(
            panel,
            { clipPath: 'inset(0% 0% 100% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: EASE.inOut },
          )
          .from(
            '[data-menu-item]',
            { yPercent: 110, opacity: 0, duration: 0.7, stagger: 0.06, ease: EASE.out },
            '-=0.42',
          )
          .from('[data-menu-foot]', { opacity: 0, duration: 0.5 }, '-=0.35')
      } else {
        gsap.to(panel, {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.5,
          ease: EASE.inOut,
          onComplete: () => gsap.set(panel, { autoAlpha: 0 }),
        })
      }
    },
    { scope: panelRef, dependencies: [open, allowMotion] },
  )

  // Modal behaviour: scroll lock, Escape, focus trap, focus restoration.
  useEffect(() => {
    if (!open) {
      startScroll()
      restoreFocusRef.current?.focus()
      restoreFocusRef.current = null
      return
    }

    restoreFocusRef.current = document.activeElement as HTMLElement | null
    stopScroll()

    const panel = panelRef.current
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panel) return

      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  return (
    <div
      ref={panelRef}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      // `inert` keeps the closed menu out of the tab order and the
      // accessibility tree even while it is still painted at opacity 0.
      inert={!open}
      className="invisible fixed inset-0 z-[85] flex flex-col justify-between bg-ink-950/97 pb-10 pt-[var(--header-h)] backdrop-blur-xl lg:hidden"
      style={{ opacity: 0 }}
    >
      <nav aria-label="Primary mobile" className="shell flex-1 overflow-y-auto py-8">
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.href} className="line-mask border-b border-[var(--rule)]">
              <a
                data-menu-item
                href={item.href}
                onClick={(event) => {
                  event.preventDefault()
                  onNavigate(item.href)
                }}
                className="flex items-baseline gap-4 py-4 sm:py-5"
              >
                <span className="type-meta tabular text-spark-500">{item.index}</span>
                <span className="type-h2">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div data-menu-foot className="shell space-y-6">
        <div>
          <p className="type-meta mb-2">Start a conversation</p>
          <a
            href={`mailto:${SITE.email}`}
            className="text-lg font-medium underline decoration-ink-600 underline-offset-[6px] transition-colors duration-200 hover:decoration-spark-500"
          >
            {SITE.email}
          </a>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {SOCIAL_LINKS.map((social) => (
            <li key={social.label}>
              <a
                href={social.href}
                target="_blank"
                rel="noreferrer noopener"
                className="type-meta transition-colors duration-200 hover:text-paper"
              >
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
