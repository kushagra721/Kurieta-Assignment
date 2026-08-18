import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { NODE_FRAGMENT, NODE_VERTEX } from '../shaders/stage.glsl'
import { getPointer } from '../../../lib/pointer'
import { ACT, actOrigin, actWeight, stage } from '../stageState'

const SIGNAL = new THREE.Color('#3d5cff').convertSRGBToLinear()
const SPARK = new THREE.Color('#ff2d62').convertSRGBToLinear()

/** Reused every frame so the update loop allocates nothing. */
const dummy = new THREE.Object3D()

interface ServiceNodesProps {
  count: number
  detail: number
  animate: boolean
}

/**
 * The services act — one solid per practice, wired back to a shared centre.
 *
 * The section's argument is that the five practices are separated for clarity
 * and never in the work, so they are drawn as five distinct bodies on one
 * armature rather than five icons in a grid. Opening a service row in the DOM
 * lights its node here: the 3D layer is reacting to the page's own content,
 * which is a better answer to "responds to the user" than a mouse-follow.
 */
export function ServiceNodes({ count, detail, animate }: ServiceNodesProps) {
  const groupRef = useRef<THREE.Group>(null)
  const meshRef = useRef<THREE.InstancedMesh>(null)

  // Ring layout, computed once. The seats sit on a wave rather than a flat
  // circle so the group reads as a constellation, not a clock face.
  const seats = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2 - Math.PI / 2
        return { angle, radius: 2.5, y: Math.sin(angle * 2) * 0.42 }
      }),
    [count],
  )

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWeight: { value: 0 },
      uColorSignal: { value: SIGNAL },
      uColorSpark: { value: SPARK },
    }),
    [],
  )

  /**
   * Geometry, per-instance channels and material are all built together: the
   * `aActive` attribute has to exist on the geometry before the material first
   * compiles, or the shader binds a missing attribute on frame one.
   */
  const { geometry, material, active } = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(0.42, detail)

    const activeAttribute = new THREE.InstancedBufferAttribute(new Float32Array(count), 1)
    const phase = new THREE.InstancedBufferAttribute(new Float32Array(count), 1)
    for (let index = 0; index < count; index += 1) phase.setX(index, index * 1.7)

    geo.setAttribute('aActive', activeAttribute)
    geo.setAttribute('aPhase', phase)

    const mat = new THREE.ShaderMaterial({
      vertexShader: NODE_VERTEX,
      fragmentShader: NODE_FRAGMENT,
      uniforms,
      transparent: true,
      depthWrite: false,
    })

    return { geometry: geo, material: mat, active: activeAttribute }
  }, [count, detail, uniforms])

  // The armature: a spoke from the centre out to each seat.
  const lineGeometry = useMemo(() => {
    const points: number[] = []
    for (const seat of seats) {
      points.push(0, 0, 0)
      points.push(Math.cos(seat.angle) * seat.radius, seat.y, Math.sin(seat.angle) * seat.radius)
    }
    const buffer = new THREE.BufferGeometry()
    buffer.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
    return buffer
  }, [seats])

  const lineMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: SIGNAL,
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
      material.dispose()
      lineGeometry.dispose()
      lineMaterial.dispose()
    },
    [geometry, material, lineGeometry, lineMaterial],
  )

  useFrame((frame, delta) => {
    const group = groupRef.current
    const mesh = meshRef.current
    if (!group || !mesh) return

    const weight = actWeight(ACT.SERVICES) * stage.reveal
    // Below the visibility threshold this act stops costing anything at all.
    group.visible = weight > 0.002
    if (!group.visible) return

    const time = animate ? frame.clock.elapsedTime : 0
    const pointer = getPointer()

    uniforms.uTime.value = time
    uniforms.uWeight.value = weight
    lineMaterial.opacity = 0.22 * weight

    for (let index = 0; index < seats.length; index += 1) {
      const seat = seats[index]

      // Eased rather than set, so opening a row is a move and not a jump.
      const current = active.getX(index)
      const next = current + ((index === stage.service ? 1 : 0) - current) * Math.min(1, delta * 6)
      active.setX(index, next)

      // The open practice steps forward out of the ring.
      const radius = seat.radius * (1 + next * 0.12)
      const drift = Math.sin(time * 0.5 + index) * 0.08

      dummy.position.set(Math.cos(seat.angle) * radius, seat.y + drift, Math.sin(seat.angle) * radius)
      dummy.rotation.set(time * 0.16 + index, time * 0.22 + index, 0)
      dummy.scale.setScalar((0.72 + next * 0.55) * weight)
      dummy.updateMatrix()
      mesh.setMatrixAt(index, dummy.matrix)
    }

    mesh.instanceMatrix.needsUpdate = true
    active.needsUpdate = true

    if (animate) group.rotation.y += delta * 0.075
    group.rotation.x += (pointer.ny * 0.28 - group.rotation.x) * 0.04
  })

  return (
    <group position={actOrigin(ACT.SERVICES)}>
      <group ref={groupRef}>
        <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />
        <lineSegments geometry={lineGeometry} material={lineMaterial} />
      </group>
    </group>
  )
}
