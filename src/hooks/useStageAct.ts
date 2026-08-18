import { useRef, type RefObject } from 'react'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from '../animations/motion'
import { stage, type ActId } from '../components/three/stageState'

interface StageActOptions {
  /** Where in the viewport the section takes the stage. */
  start?: string
  end?: string
  /**
   * Optional 0 → 1 progress reporter for sections that drive something inside
   * their own act (the hero dolly, the work gallery's horizontal travel).
   */
  onProgress?: (progress: number) => void
}

/**
 * Hands the 3D stage over to a section while that section owns the viewport.
 *
 * Sections declare *which act they are*, never what the scene should do — the
 * stage director decides how to get there. That inversion is what lets the
 * whole page share one continuous WebGL composition without any section
 * knowing about the others.
 */
export function useStageAct(
  id: ActId,
  ref: RefObject<HTMLElement | null>,
  { start = 'top 60%', end = 'bottom 40%', onProgress }: StageActOptions = {},
) {
  // Kept in a ref so changing the callback identity never rebuilds the trigger.
  const progressRef = useRef(onProgress)
  progressRef.current = onProgress

  useGSAP(
    () => {
      const element = ref.current
      if (!element) return

      const claim = () => {
        stage.actTarget = id
      }

      const trigger = ScrollTrigger.create({
        trigger: element,
        start,
        end,
        onToggle: (self) => {
          if (self.isActive) claim()
        },
        // `onUpdate` only fires while the trigger is active, so re-claiming here
        // is free and makes the mapping self-healing. `onToggle` alone is not
        // enough: a jump straight into the middle of a section — the chapter
        // rail, an anchor link, a reload at depth — can land without a toggle
        // ever firing, and the stage would stay pointed at the previous act.
        onUpdate: (self) => {
          claim()
          progressRef.current?.(self.progress)
        },
        // Layout shifts (fonts, the pinned gallery re-measuring) move every
        // trigger. If this one is active after the recalculation, say so.
        onRefresh: (self) => {
          if (self.isActive) claim()
        },
      })

      return () => trigger.kill()
    },
    { dependencies: [id, start, end] },
  )
}
