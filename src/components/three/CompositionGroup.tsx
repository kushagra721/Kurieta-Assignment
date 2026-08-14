import { useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { Group } from 'three'
import { heroSceneState } from './sceneState'

/**
 * Places the whole sculpture inside the page's layout, not just the viewport.
 *
 * On a wide screen the composition is asymmetric: the headline holds the left,
 * the core sits right of centre and slightly high, and the two overlap only at
 * the edges. On portrait screens there is no room for that, so the object
 * recentres and drops behind the type as atmosphere instead of a subject.
 *
 * Doing this in one place keeps the individual objects ignorant of layout.
 */
export function CompositionGroup({ children }: { children: ReactNode }) {
  const ref = useRef<Group>(null)
  const { size } = useThree()

  useFrame(() => {
    const group = ref.current
    if (!group) return

    const aspect = size.width / size.height
    const wide = aspect > 1.25

    const targetX = wide ? 1.45 : 0
    const targetY = wide ? 0.25 : 0.45
    // Portrait has no room to place the object beside the type, so it drops
    // behind it as atmosphere — present enough to feel three-dimensional,
    // small enough that the headline still owns the frame.
    const targetScale = (wide ? 0.82 : 0.7) * (1 - heroSceneState.scroll * 0.12)

    group.position.x += (targetX - group.position.x) * 0.08
    group.position.y += (targetY - group.position.y) * 0.08
    group.scale.setScalar(group.scale.x + (targetScale - group.scale.x) * 0.08)
  })

  return (
    <group ref={ref} scale={0.82}>
      {children}
    </group>
  )
}
