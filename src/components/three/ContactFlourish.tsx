import { Canvas } from '@react-three/fiber'
import { subscribePointer } from '../../lib/pointer'
import { useEffect } from 'react'
import { useExperience } from '../../hooks/useExperience'
import { CameraRig } from './CameraRig'
import { Core } from './objects/Core'
import { Lattice } from './objects/Lattice'
import { staticSceneState } from './sceneState'

/**
 * The small 3D beat beside the contact form.
 *
 * A deliberately reduced echo of the hero object — same shader, same brand
 * light, a fraction of the geometry and no glow shell or particle field. It is
 * mounted only when the section is close to view, dropped entirely on
 * low-tier devices, and renders at a capped DPR: a flourish should never be
 * the reason a page stutters at the moment someone decides to get in touch.
 */
export function ContactFlourish() {
  const { dpr, allowMotion } = useExperience()

  useEffect(subscribePointer, [])

  return (
    <Canvas
      dpr={[1, Math.min(dpr[1], 1.5)]}
      camera={{ position: [0, 0, 4.4], fov: 40, near: 0.1, far: 20 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      performance={{ min: 0.3 }}
      style={{ pointerEvents: 'none' }}
    >
      {/* Driven by the static state so it is fully present regardless of how
          far the visitor has scrolled past the hero. */}
      <CameraRig animate={allowMotion} state={staticSceneState} />
      <group scale={0.85}>
        <Core detail={3} withGlow={false} animate={allowMotion} state={staticSceneState} />
        <Lattice animate={allowMotion} state={staticSceneState} />
      </group>
    </Canvas>
  )
}

export default ContactFlourish
