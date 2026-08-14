import { useFrame, useThree } from '@react-three/fiber'
import { getPointer } from '../../lib/pointer'
import { heroSceneState, type SceneState } from './sceneState'

/**
 * Camera behaviour.
 *
 * Three jobs, all damped rather than set, so nothing in the frame ever snaps:
 *  - a small pointer parallax that gives the form real volume;
 *  - a scroll dolly that pushes the camera through the core as the hero
 *    hands over to the next section;
 *  - a responsive pull-back, because a fixed field of view crops the sculpture
 *    badly on a portrait phone.
 */
export function CameraRig({
  animate,
  state = heroSceneState,
}: {
  animate: boolean
  state?: SceneState
}) {
  const { camera, size } = useThree()

  useFrame(() => {
    const pointer = getPointer()
    const aspect = size.width / size.height

    // Narrow viewports need more distance to fit the same subject.
    const baseDistance = aspect < 0.8 ? 6.2 : aspect < 1.2 ? 5.4 : 4.8
    const targetZ = baseDistance - state.scroll * 1.6

    const parallax = animate ? 1 : 0.35
    camera.position.x += (pointer.nx * 0.45 * parallax - camera.position.x) * 0.04
    camera.position.y += (pointer.ny * 0.32 * parallax - camera.position.y) * 0.04
    camera.position.z += (targetZ - camera.position.z) * 0.06

    camera.lookAt(0, 0, 0)
  })

  return null
}
