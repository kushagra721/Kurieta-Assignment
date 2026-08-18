import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { PARTICLE_FRAGMENT, PARTICLE_VERTEX } from '../shaders/core.glsl'
import { getPointer } from '../../../lib/pointer'
import { stage } from '../stageState'

interface ParticleFieldProps {
  count: number
  animate: boolean
}

/**
 * The atmosphere every act is suspended in.
 *
 * Unlike the acts, this never leaves: the field rides with the camera down the
 * whole flight, which is what makes six installations 15 units apart feel like
 * one continuous space rather than six rooms. Positions are generated once on
 * the CPU and never touched again — all per-frame movement (drift, pointer
 * parallax, scroll recession) happens in the vertex shader, so the whole field
 * costs one uniform update and one draw call no matter how many points it holds.
 */
export function ParticleField({ count, animate }: ParticleFieldProps) {
  const groupRef = useRef<THREE.Group>(null)
  const { camera } = useThree()

  /**
   * Geometry, uniforms and material are owned here rather than declared in
   * JSX. A uniform object handed to a JSX material is not guaranteed to be the
   * one the material ends up using, and the failure is silent — the field
   * simply freezes at its initial values.
   */
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const scales = new Float32Array(count)
    const offsets = new Float32Array(count)

    for (let index = 0; index < count; index += 1) {
      // Distributed in a hollow shell so the middle stays clear for the act.
      const radius = 3.4 + Math.random() * 7.5
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[index * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.62
      positions[index * 3 + 2] = radius * Math.cos(phi)

      scales[index] = 0.35 + Math.random() * 0.9
      offsets[index] = Math.random() * Math.PI * 2
    }

    const buffer = new THREE.BufferGeometry()
    buffer.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    buffer.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    buffer.setAttribute('aOffset', new THREE.BufferAttribute(offsets, 1))
    return buffer
  }, [count])

  const { material, uniforms } = useMemo(() => {
    const values = {
      uTime: { value: 0 },
      uSize: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
      uColor: { value: new THREE.Color('#b4bdda').convertSRGBToLinear() },
    }
    return {
      uniforms: values,
      material: new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERTEX,
        fragmentShader: PARTICLE_FRAGMENT,
        uniforms: values,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    }
  }, [])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame((frame) => {
    const group = groupRef.current
    if (!group) return

    const pointer = getPointer()

    // Ride with the camera down the line of acts. Lagging slightly behind the
    // camera rather than locking to it is what makes the field read as space
    // being travelled through instead of a skybox stuck to the lens.
    group.position.z += (camera.position.z - group.position.z) * 0.06

    uniforms.uTime.value = animate ? frame.clock.elapsedTime : 0
    // Only the hero thins the field out; past that it is pure atmosphere.
    uniforms.uScroll.value = stage.hero * Math.max(0, 1 - stage.act) * 0.6
    uniforms.uPointer.value.set(pointer.nx, pointer.ny)
    uniforms.uSize.value = 5.5 * stage.reveal
  })

  return (
    <group ref={groupRef}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}
