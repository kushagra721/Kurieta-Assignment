import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getPointer } from '../../../lib/pointer'
import { actWeight, stage } from '../stageState'

interface ShardsProps {
  count: number
  animate: boolean
  act: number
}

/** Reused across frames so the update loop allocates nothing. */
const dummy = new THREE.Object3D()

/**
 * Fragments in orbit around the core.
 *
 * A single `InstancedMesh`: one geometry, one material, one draw call for the
 * whole band regardless of count. Each instance's orbit is derived from its
 * index, so the arrangement is deterministic and needs no stored state.
 */
export function Shards({ count, animate, act }: ShardsProps) {
  const ref = useRef<THREE.InstancedMesh>(null)

  const geometry = useMemo(() => new THREE.OctahedronGeometry(0.05, 0), [])
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#8fa1ff').convertSRGBToLinear(),
        transparent: true,
        opacity: 0.45,
      }),
    [],
  )

  const orbits = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const golden = index * 2.39996 // golden-angle spacing — no clustering
        return {
          radius: 1.95 + (index % 4) * 0.38,
          speed: 0.12 + (index % 5) * 0.05,
          phase: golden,
          tilt: Math.sin(golden * 1.7) * 0.55,
          scale: 0.55 + ((index * 37) % 100) / 140,
        }
      }),
    [count],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame((frame, delta) => {
    const mesh = ref.current
    if (!mesh) return

    const weight = actWeight(act) * stage.reveal
    mesh.visible = weight > 0.002
    if (!mesh.visible) return

    const time = animate ? frame.clock.elapsedTime : 0
    const pointer = getPointer()

    for (let index = 0; index < orbits.length; index += 1) {
      const orbit = orbits[index]
      const angle = orbit.phase + time * orbit.speed
      // The band flings outward as the hero hands over — the composition comes
      // apart rather than simply fading.
      const radius = orbit.radius * (1 + stage.hero * 0.9)

      dummy.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle * 0.8 + orbit.tilt) * radius * 0.42,
        Math.sin(angle) * radius,
      )
      dummy.rotation.set(angle * 1.4, angle, orbit.tilt)
      dummy.scale.setScalar(orbit.scale * weight)
      dummy.updateMatrix()
      mesh.setMatrixAt(index, dummy.matrix)
    }

    mesh.instanceMatrix.needsUpdate = true
    mesh.rotation.y += (pointer.nx * 0.3 - mesh.rotation.y) * 0.04
    material.opacity = 0.45 * weight * (1 - stage.hero)

    if (!animate) return
    // Keep the orbit advancing very slowly even when the tab is throttled, so
    // returning to it never looks frozen.
    mesh.rotation.z += delta * 0.008
  })

  return <instancedMesh ref={ref} args={[geometry, material, count]} frustumCulled={false} />
}
