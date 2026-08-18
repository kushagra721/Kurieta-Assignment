import { useEffect, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react'
import { ACT, stage } from '../three/stageState'
import { scrollTo } from '../../lib/smoothScroll'

/**
 * The six acts, in the order the camera flies them. Kept here rather than
 * derived from `NAV_ITEMS` because the rail is a map of the *3D* structure —
 * two of these (the story and the process) cover more than one DOM section.
 */
const ACTS = [
  { id: ACT.HERO, href: '#hero', label: 'Opening' },
  { id: ACT.STORY, href: '#about', label: 'The story' },
  { id: ACT.SERVICES, href: '#services', label: 'Practices' },
  { id: ACT.WORK, href: '#work', label: 'The work' },
  { id: ACT.PROCESS, href: '#process', label: 'How we work' },
  { id: ACT.CONTACT, href: '#contact', label: 'Contact' },
] as const

/**
 * A chapter rail for the scroll.
 *
 * The page is a single continuous camera move through six installations, which
 * is lovely to travel and hard to hold in your head — a visitor three sections
 * deep has no idea how much is left. The rail answers that: a spring-driven
 * progress line, one tick per act, and the current act named.
 *
 * Framer Motion earns its place here specifically. GSAP already owns the
 * scroll-*scrubbed* choreography on this page; what this needs instead is
 * spring physics on a value derived from scroll position, plus presence
 * animation for a label that mounts and unmounts — both of which are Framer's
 * strengths and neither of which is a good fit for a ScrollTrigger timeline.
 */
export function ActRail() {
  const { scrollYProgress } = useScroll()
  const reduced = useReducedMotion()

  // The raw progress value is jittery under smooth scrolling. A spring gives
  // the line its own weight, so it trails the scroll slightly and settles —
  // the same physical logic the 3D camera is using one layer down.
  const progress = useSpring(scrollYProgress, {
    stiffness: reduced ? 400 : 120,
    damping: reduced ? 60 : 26,
    restDelta: 0.0005,
  })

  const [current, setCurrent] = useState<number>(ACT.HERO)
  // The rail is a map of how much is left. At the bottom of the page there is
  // none left, and its label would sit on top of the footer's back-to-top
  // control — so it retires rather than fighting for the corner.
  const [spent, setSpent] = useState(false)

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    setSpent(value > 0.965)
  })

  // The stage's act is a mutable value read by the render loop, not React
  // state. Sampling it on a frame loop and committing only on change means the
  // rail re-renders about six times per page rather than sixty times a second.
  useEffect(() => {
    let frame = 0
    const sample = () => {
      const nearest = Math.round(stage.act)
      setCurrent((previous) => (previous === nearest ? previous : nearest))
      frame = requestAnimationFrame(sample)
    }
    frame = requestAnimationFrame(sample)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <motion.nav
      aria-label="Page sections"
      // Hidden from assistive tech as well as the eye once it retires — a
      // control that cannot be clicked should not be reachable by tab either.
      aria-hidden={spent}
      inert={spent}
      animate={{ opacity: spent ? 0 : 1, x: spent ? 24 : 0 }}
      transition={{ duration: reduced ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none fixed right-[calc(var(--gutter)/1.6)] top-1/2 z-[80] hidden -translate-y-1/2 lg:block"
    >
      <ol className="flex flex-col items-end gap-4">
        {ACTS.map((act) => {
          const isCurrent = current === act.id
          return (
            <li key={act.href} className="pointer-events-auto flex items-center justify-end gap-3">
              <AnimatePresence initial={false}>
                {isCurrent && (
                  <motion.span
                    key="label"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: reduced ? 0 : 0.32, ease: [0.16, 1, 0.3, 1] }}
                    className="type-meta whitespace-nowrap text-ink-300"
                  >
                    {act.label}
                  </motion.span>
                )}
              </AnimatePresence>

              <a
                href={act.href}
                onClick={(event) => {
                  event.preventDefault()
                  scrollTo(act.href)
                }}
                // The tick itself is 2px tall; the hit area is not. A 44px
                // target is the difference between a control and a decoration.
                className="flex h-6 w-12 items-center justify-end"
              >
                <span className="sr-only">{act.label}</span>
                <motion.span
                  aria-hidden="true"
                  className="block h-px rounded-full bg-paper"
                  animate={{
                    width: isCurrent ? 40 : 16,
                    opacity: isCurrent ? 1 : 0.28,
                  }}
                  transition={{ duration: reduced ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                />
              </a>
            </li>
          )
        })}
      </ol>

      {/* Total progress, sitting behind the ticks as a single hairline. */}
      <span
        aria-hidden="true"
        className="absolute -left-4 top-0 block h-full w-px overflow-hidden bg-ink-700/60"
      >
        <motion.span
          className="block h-full w-full origin-top bg-gradient-to-b from-signal-500 to-spark-500"
          style={{ scaleY: progress }}
        />
      </span>
    </motion.nav>
  )
}

export default ActRail
