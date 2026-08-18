import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { getPointer } from '../../lib/pointer'
import { ACT_SPACING, decayPulse, stage } from './stageState'

/**
 * The stage director.
 *
 * Owns two jobs and nothing else:
 *  - easing `act` toward whatever the sections have asked for, so the travel
 *    between installations is always damped no matter how violently the
 *    visitor scrolls;
 *  - flying the camera, with a pointer parallax and a per-act framing offset.
 *
 * Everything is damped rather than set. Nothing in this scene is ever allowed
 * to snap — that is the whole difference between "3D on a page" and cinematic.
 */
export function StageDirector({ animate }: { animate: boolean }) {
  const { camera, size } = useThree()
  // `lookAt` rewrites the whole rotation every frame, so the roll has to be
  // kept outside it and re-applied afterwards.
  const roll = useRef(0)

  useFrame((_, delta) => {
    const pointer = getPointer()
    const aspect = size.width / size.height

    decayPulse(delta)

    // Frame-rate independent damping: the same feel at 30fps and 144fps.
    const ease = 1 - Math.pow(0.0009, delta)
    stage.act += (stage.actTarget - stage.act) * ease
    stage.velocity *= 1 - Math.min(1, delta * 6)

    // Narrow viewports need more distance to fit the same subject.
    const distance = aspect < 0.8 ? 7 : aspect < 1.2 ? 6.1 : 5.4

    // The hero has its own dolly on top of the act travel: the camera pushes
    // toward the core as the first section hands over.
    const heroDolly = stage.hero * 1.7 * Math.max(0, 1 - stage.act)

    const targetZ = -ACT_SPACING * stage.act + distance - heroDolly
    // Acts alternate their framing slightly so the flight down the line never
    // looks like a straight rail.
    const sway = Math.sin(stage.act * Math.PI) * 0.55
    const parallax = animate ? 1 : 0.35

    camera.position.x += (sway + pointer.nx * 0.5 * parallax - camera.position.x) * 0.045
    camera.position.y += (pointer.ny * 0.34 * parallax - camera.position.y) * 0.045
    camera.position.z += (targetZ - camera.position.z) * 0.075

    // A whisper of roll, scaled by scroll velocity — the frame leans into the
    // movement and settles when the visitor stops.
    roll.current += (stage.velocity * 0.045 - roll.current) * 0.06

    camera.lookAt(sway * 0.35, 0, -ACT_SPACING * stage.act)
    camera.rotation.z += roll.current
  })

  return null
}
