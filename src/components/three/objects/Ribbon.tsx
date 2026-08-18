import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RIBBON_FRAGMENT, RIBBON_VERTEX } from '../shaders/stage.glsl'
import { getPointer } from '../../../lib/pointer'
import { ACT, actOrigin, actWeight, stage } from '../stageState'

const SIGNAL = new THREE.Color('#3d5cff').convertSRGBToLinear()
const SPARK = new THREE.Color('#ff2d62').convertSRGBToLinear()

/**
 * The story act — a knotted band with no beginning and no end.
 *
 * The About section argues that Kurieta is not a supplier handing work across a
 * gap but one continuous surface with its client. This is that sentence as
 * geometry: a single band folded through itself, impossible to point at the
 * join. It turns with the pointer and swells with scroll velocity, so it is
 * demonstrably live rather than a rendered loop.
 */
export function Ribbon({ segments, animate }: { segments: number; animate: boolean }) {
  const groupRef = useRef<THREE.Group>(null)

  /**
   * Geometry, uniforms and material are built together and handed to the mesh
   * as instances rather than declared as JSX props. Uniform objects passed
   * through JSX are not guaranteed to stay identity-stable, and a per-frame
   * uniform write that lands on a detached object is invisible *and* silent —
   * exactly the kind of bug that costs an afternoon. Owning the material makes
   * the write unambiguous.
   */
  const { geometry, material, uniforms } = useMemo(() => {
    const geo = new THREE.TorusKnotGeometry(
      1.55,
      0.34,
      segments,
      Math.max(12, Math.round(segments / 8)),
      2,
      3,
    )

    const values = {
      uTime: { value: 0 },
      uWeight: { value: 0 },
      uVelocity: { value: 0 },
      uColorSignal: { value: SIGNAL },
      uColorSpark: { value: SPARK },
    }

    const mat = new THREE.ShaderMaterial({
      vertexShader: RIBBON_VERTEX,
      fragmentShader: RIBBON_FRAGMENT,
      uniforms: values,
      transparent: true,
      side: THREE.DoubleSide,
    })

    return { geometry: geo, material: mat, uniforms: values }
  }, [segments])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame((frame, delta) => {
    const group = groupRef.current
    if (!group) return

    const weight = actWeight(ACT.STORY) * stage.reveal
    // Below the visibility threshold the whole act stops costing anything.
    group.visible = weight > 0.002
    if (!group.visible) return

    const pointer = getPointer()

    uniforms.uTime.value = animate ? frame.clock.elapsedTime : 0
    uniforms.uWeight.value = weight
    uniforms.uVelocity.value = stage.velocity

    if (animate) {
      group.rotation.y += delta * 0.13
      group.rotation.z += delta * 0.04
    }
    group.rotation.x += (pointer.ny * 0.4 - group.rotation.x) * 0.04
    group.position.x += (pointer.nx * 0.3 - group.position.x) * 0.04

    // Arrives from further away than it settles, so entering the act feels
    // like the object comes to meet the visitor.
    // Recedes as it fades. The camera is closing on it during the fade, so
    // without this the band grows and dims at the same time — which reads as a
    // rendering glitch rather than a fly-past.
    group.scale.setScalar(0.42 + weight * 0.58)
  })

  return (
    <group position={actOrigin(ACT.STORY)}>
      <group ref={groupRef}>
        <mesh geometry={geometry} material={material} />
      </group>
    </group>
  )
}
