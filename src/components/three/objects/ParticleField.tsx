import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PARTICLE_FRAGMENT, PARTICLE_VERTEX } from '../shaders/core.glsl'
import { getPointer } from '../../../lib/pointer'
import { heroSceneState, type SceneState } from '../sceneState'

interface ParticleFieldProps {
  count: number
  animate: boolean
  state?: SceneState
}

/**
 * The constellation the core sits inside.
 *
 * Positions are generated once on the CPU and never touched again — all
 * per-frame movement (drift, pointer parallax, scroll recession) happens in
 * the vertex shader, so the whole field costs one uniform update and one draw
 * call no matter how many points it holds.
 */
export function ParticleField({ count, animate, state = heroSceneState }: ParticleFieldProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const scales = new Float32Array(count)
    const offsets = new Float32Array(count)

    for (let index = 0; index < count; index += 1) {
      // Distributed in a hollow shell so the middle stays clear for the core.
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

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 5.5 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
      uColor: { value: new THREE.Color('#b4bdda').convertSRGBToLinear() },
    }),
    [],
  )

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((frame) => {
    const pointer = getPointer()
    uniforms.uTime.value = animate ? frame.clock.elapsedTime : 0
    uniforms.uScroll.value = state.scroll
    uniforms.uPointer.value.set(pointer.nx, pointer.ny)
    uniforms.uSize.value = 5.5 * state.reveal
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={PARTICLE_VERTEX}
        fragmentShader={PARTICLE_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
