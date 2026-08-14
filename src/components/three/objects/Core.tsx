import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CORE_FRAGMENT, CORE_VERTEX, GLOW_FRAGMENT, GLOW_VERTEX } from '../shaders/core.glsl'
import { getPointer } from '../../../lib/pointer'
import { decayPulse, heroSceneState, type SceneState } from '../sceneState'

/** Brand colours, converted once into the renderer's working colour space. */
const SIGNAL = new THREE.Color('#3d5cff').convertSRGBToLinear()
const SPARK = new THREE.Color('#ff2d62').convertSRGBToLinear()
const BASE = new THREE.Color('#070a16').convertSRGBToLinear()

interface CoreProps {
  detail: number
  withGlow: boolean
  animate: boolean
  /** Which state object drives scroll/reveal. Defaults to the hero scene. */
  state?: SceneState
}

/**
 * The lead 3D moment: a liquid, self-lit form that never repeats a pose.
 *
 * Geometry and materials are created once with `useMemo` and disposed by R3F
 * when the component unmounts. Every frame only writes to uniform values —
 * no allocation, no `setState`, no React work at all.
 */
export function Core({ detail, withGlow, animate, state = heroSceneState }: CoreProps) {
  const groupRef = useRef<THREE.Group>(null)
  const coreMaterialRef = useRef<THREE.ShaderMaterial>(null)

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, detail), [detail])
  // The shell must clear the core's own displacement at every point, or the
  // core pokes through it and leaves hard-edged facets in the silhouette.
  const glowGeometry = useMemo(
    () => new THREE.IcosahedronGeometry(1.34, Math.max(4, detail)),
    [detail],
  )

  // Three never frees GPU memory on its own. These geometries are constructed
  // outside JSX, so their disposal is ours to own.
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => glowGeometry.dispose(), [glowGeometry])

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: 0.24 },
      uFrequency: { value: 1.15 },
      uPointer: { value: new THREE.Vector2() },
      uPulse: { value: 0 },
      uScroll: { value: 0 },
      uIntensity: { value: 1 },
      uColorSignal: { value: SIGNAL },
      uColorSpark: { value: SPARK },
      uColorBase: { value: BASE },
    }),
    [],
  )

  const glowUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: 0.14 },
      uFrequency: { value: 1.3 },
      uScroll: { value: 0 },
      uOpacity: { value: 0.34 },
      uColorSignal: { value: SIGNAL },
      uColorSpark: { value: SPARK },
    }),
    [],
  )

  useFrame((frame, delta) => {
    const group = groupRef.current
    const coreMaterial = coreMaterialRef.current
    if (!group || !coreMaterial) return

    // Under reduced motion the form is still fully rendered and still reacts
    // to the pointer — it simply stops evolving on its own.
    const time = animate ? frame.clock.elapsedTime : 0
    const pointer = getPointer()

    decayPulse(state, delta)

    coreUniforms.uTime.value = time
    coreUniforms.uScroll.value = state.scroll
    coreUniforms.uPulse.value = state.pulse
    coreUniforms.uIntensity.value = state.reveal
    coreUniforms.uPointer.value.set(pointer.nx, pointer.ny)

    glowUniforms.uTime.value = time
    glowUniforms.uScroll.value = state.scroll
    glowUniforms.uOpacity.value = 0.34 * state.reveal * (1 - state.scroll * 0.7)

    // Slow tumble plus pointer lean. Damped toward the target rather than set,
    // so a fast flick of the mouse never snaps the object.
    if (animate) {
      group.rotation.y += delta * 0.11
      group.rotation.x += delta * 0.035
    }
    group.position.x += (pointer.nx * 0.22 - group.position.x) * 0.05
    group.position.y += (pointer.ny * 0.16 - group.position.y) * 0.05

    const scale = 1 - state.scroll * 0.28
    group.scale.setScalar(scale * (0.6 + state.reveal * 0.4))
  })

  return (
    <group ref={groupRef}>
      <mesh geometry={geometry}>
        <shaderMaterial
          ref={coreMaterialRef}
          vertexShader={CORE_VERTEX}
          fragmentShader={CORE_FRAGMENT}
          uniforms={coreUniforms}
        />
      </mesh>

      {withGlow && (
        <mesh geometry={glowGeometry}>
          <shaderMaterial
            vertexShader={GLOW_VERTEX}
            fragmentShader={GLOW_FRAGMENT}
            uniforms={glowUniforms}
            transparent
            depthWrite={false}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
    </group>
  )
}
