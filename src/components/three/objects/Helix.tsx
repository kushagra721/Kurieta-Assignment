import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getPointer } from '../../../lib/pointer'
import { ACT, actOrigin, actWeight, stage } from '../stageState'

/** Reused every frame so the update loop allocates nothing. */
const dummy = new THREE.Object3D()
const SIGNAL = new THREE.Color('#6b84ff').convertSRGBToLinear()
/* The ties between strands are structure, not signal — a cool grey-blue keeps
   them from reading as error lines drawn across the copy. */
const RUNG = new THREE.Color('#3d5cff').convertSRGBToLinear()

/**
 * The process act — a rising double helix.
 *
 * The section describes five stages run *with* a client rather than at them, so
 * the geometry is two strands climbing the same axis, rungs tying them together
 * at each stage. It is the only act built entirely from instanced primitives
 * with no custom shader: two draw calls for the whole structure, which leaves
 * the frame budget for the acts on either side of it.
 */
export function Helix({ count, animate }: { count: number; animate: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const beadsRef = useRef<THREE.InstancedMesh>(null)
  const rungsRef = useRef<THREE.InstancedMesh>(null)

  /** Five stages, each a bright bead; the rest of the beads are the travel. */
  const STAGES = 5
  const beads = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const t = index / (count - 1)
        // Two strands: even indices climb one, odd the other, half a turn apart.
        const strand = index % 2
        const angle = t * Math.PI * 4 + strand * Math.PI
        const isStage = Math.abs((t * (STAGES - 1)) % 1) < 0.06
        return { t, angle, isStage, strand }
      }),
    [count],
  )

  const geometry = useMemo(() => new THREE.OctahedronGeometry(0.14, 0), [])
  const rungGeometry = useMemo(() => new THREE.BoxGeometry(1, 0.012, 0.012), [])

  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: SIGNAL,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )

  const rungMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: RUNG,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      rungGeometry.dispose()
      material.dispose()
      rungMaterial.dispose()
    },
    [geometry, rungGeometry, material, rungMaterial],
  )

  const rungCount = Math.floor(count / 2)

  useFrame((frame, delta) => {
    const group = groupRef.current
    const mesh = beadsRef.current
    const rungs = rungsRef.current
    if (!group || !mesh || !rungs) return

    const weight = actWeight(ACT.PROCESS) * stage.reveal
    group.visible = weight > 0.002
    if (!group.visible) return

    const time = animate ? frame.clock.elapsedTime : 0
    const pointer = getPointer()
    const radius = 1.15

    for (let index = 0; index < beads.length; index += 1) {
      const bead = beads[index]
      const angle = bead.angle + time * 0.22
      const y = (bead.t - 0.5) * 4.6

      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
      dummy.rotation.set(angle, angle * 0.5, 0)
      // The five stage markers are the only beads at full size — the structure
      // reads as five moments, not sixty particles.
      dummy.scale.setScalar((bead.isStage ? 1.8 : 0.62) * weight)
      dummy.updateMatrix()
      mesh.setMatrixAt(index, dummy.matrix)
    }

    // Rungs bridge the two strands at every second bead.
    for (let index = 0; index < rungCount; index += 1) {
      const t = index / Math.max(1, rungCount - 1)
      const angle = t * Math.PI * 4 + time * 0.22
      const y = (t - 0.5) * 4.6

      dummy.position.set(0, y, 0)
      dummy.rotation.set(0, -angle, 0)
      dummy.scale.set(radius * 2 * weight, 1, 1)
      dummy.updateMatrix()
      rungs.setMatrixAt(index, dummy.matrix)
    }

    mesh.instanceMatrix.needsUpdate = true
    rungs.instanceMatrix.needsUpdate = true
    material.opacity = 0.85 * weight
    // The rungs are structure, not decoration — kept at a whisper so they read
    // as a tie between the strands and never as scribble over the copy.
    rungMaterial.opacity = 0.045 * weight

    if (animate) group.rotation.y += delta * 0.05
    group.rotation.x += (pointer.ny * 0.22 - group.rotation.x) * 0.04
    group.rotation.z += (pointer.nx * 0.1 - group.rotation.z) * 0.04
  })

  return (
    // The process section holds its copy in a right-hand column with the
    // heading top-left, so the helix takes the empty lower-left quadrant
    // rather than climbing through the text.
    <group position={actOrigin(ACT.PROCESS)}>
      <group ref={groupRef} position={[-2.55, -0.35, 0]} scale={1.15}>
        <instancedMesh ref={beadsRef} args={[geometry, material, count]} frustumCulled={false} />
        <instancedMesh
          ref={rungsRef}
          args={[rungGeometry, rungMaterial, rungCount]}
          frustumCulled={false}
        />
      </group>
    </group>
  )
}
