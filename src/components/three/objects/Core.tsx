import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CORE_FRAGMENT, CORE_VERTEX, GLOW_FRAGMENT, GLOW_VERTEX } from '../shaders/core.glsl'
import { getPointer } from '../../../lib/pointer'
import { actWeight, stage } from '../stageState'

/** Brand colours, converted once into the renderer's working colour space. */
const SIGNAL = new THREE.Color('#3d5cff').convertSRGBToLinear()
const SPARK = new THREE.Color('#ff2d62').convertSRGBToLinear()
const BASE = new THREE.Color('#070a16').convertSRGBToLinear()

interface CoreProps {
  detail: number
  withGlow: boolean
  animate: boolean
  /** Which act this instance belongs to — decides when it is present. */
  act: number
  /**
   * `hero` is the restless opening statement: it turbulates and recedes as the
   * section scrolls away. `calm` is the same object at rest, used to close the
   * page — the same form the visitor met at the top, finally settled.
   */
  variant?: 'hero' | 'calm'
}

/**
 * The lead 3D moment: a liquid, self-lit form that never repeats a pose.
 *
 * Geometry and materials are constructed here and disposed on unmount, and the
 * uniform objects are held by this component rather than handed to JSX. That
 * ownership is deliberate: a uniform written every frame onto an object the
 * material is not actually using fails silently — the scene simply freezes at
 * its initial values and looks like a design choice.
 *
 * Every frame only writes to uniform values — no allocation, no `setState`, no
 * React work at all.
 */
export function Core({ detail, withGlow, animate, act, variant = 'hero' }: CoreProps) {
  const groupRef = useRef<THREE.Group>(null)

  const core = useMemo(() => {
    const geometry = new THREE.IcosahedronGeometry(1, detail)
    const uniforms = {
      uTime: { value: 0 },
      uAmplitude: { value: 0.24 },
      uFrequency: { value: 1.15 },
      uPointer: { value: new THREE.Vector2() },
      uPulse: { value: 0 },
      uScroll: { value: 0 },
      uIntensity: { value: 0 },
      uColorSignal: { value: SIGNAL },
      uColorSpark: { value: SPARK },
      uColorBase: { value: BASE },
    }
    const material = new THREE.ShaderMaterial({
      vertexShader: CORE_VERTEX,
      fragmentShader: CORE_FRAGMENT,
      uniforms,
      transparent: true,
    })
    return { geometry, material, uniforms }
  }, [detail])

  const glow = useMemo(() => {
    // The shell must clear the core's own displacement at every point, or the
    // core pokes through it and leaves hard-edged facets in the silhouette.
    const geometry = new THREE.IcosahedronGeometry(1.34, Math.max(4, detail))
    const uniforms = {
      uTime: { value: 0 },
      uAmplitude: { value: 0.14 },
      uFrequency: { value: 1.3 },
      uScroll: { value: 0 },
      uOpacity: { value: 0 },
      uColorSignal: { value: SIGNAL },
      uColorSpark: { value: SPARK },
    }
    const material = new THREE.ShaderMaterial({
      vertexShader: GLOW_VERTEX,
      fragmentShader: GLOW_FRAGMENT,
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    })
    return { geometry, material, uniforms }
  }, [detail])

  // Three never frees GPU memory on its own. These are constructed outside
  // JSX, so their disposal is ours to own.
  useEffect(
    () => () => {
      core.geometry.dispose()
      core.material.dispose()
      glow.geometry.dispose()
      glow.material.dispose()
    },
    [core, glow],
  )

  useFrame((frame, delta) => {
    const group = groupRef.current
    if (!group) return

    const weight = actWeight(act) * stage.reveal
    // Below the visibility threshold the act stops costing anything.
    group.visible = weight > 0.002
    if (!group.visible) return

    // Under reduced motion the form is still fully rendered and still reacts
    // to the pointer — it simply stops evolving on its own.
    const time = animate ? frame.clock.elapsedTime : 0
    const pointer = getPointer()
    // Only the hero instance is driven by its section's own scroll; the closing
    // one is deliberately still.
    const scroll = variant === 'hero' ? stage.hero : 0

    // The closing instance is deliberately quieter. It shares the footer with
    // navigation and a wordmark, and a full-strength sculpture behind live
    // links is a legibility problem dressed up as craft.
    const presence = variant === 'calm' ? weight * 0.62 : weight

    core.uniforms.uTime.value = time
    core.uniforms.uScroll.value = scroll
    core.uniforms.uPulse.value = stage.pulse
    core.uniforms.uIntensity.value = presence
    core.uniforms.uPointer.value.set(pointer.nx, pointer.ny)

    glow.uniforms.uTime.value = time
    glow.uniforms.uScroll.value = scroll
    glow.uniforms.uOpacity.value = 0.34 * presence * (1 - scroll * 0.7)

    // Slow tumble plus pointer lean. Damped toward the target rather than set,
    // so a fast flick of the mouse never snaps the object.
    if (animate) {
      group.rotation.y += delta * (variant === 'hero' ? 0.11 : 0.06)
      group.rotation.x += delta * 0.035
    }
    group.position.x += (pointer.nx * 0.22 - group.position.x) * 0.05
    group.position.y += (pointer.ny * 0.16 - group.position.y) * 0.05

    const recede = variant === 'hero' ? 1 - scroll * 0.28 : 0.78
    group.scale.setScalar(recede * (0.6 + weight * 0.4))
  })

  return (
    <group ref={groupRef}>
      <mesh geometry={core.geometry} material={core.material} />
      {withGlow && <mesh geometry={glow.geometry} material={glow.material} />}
    </group>
  )
}
