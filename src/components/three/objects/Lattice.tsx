import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getPointer } from '../../../lib/pointer'
import { heroSceneState, type SceneState } from '../sceneState'

/**
 * The structural cage around the core.
 *
 * This is the concept made literal: a precise, unchanging geometric lattice
 * (strategy and engineering) holding a fluid, never-repeating form
 * (creativity). It counter-rotates against the core so the two read as
 * separate systems in the same object.
 *
 * Drawn as a single indexed `LineSegments` — one draw call, no fill rate.
 */
export function Lattice({
  animate,
  state = heroSceneState,
}: {
  animate: boolean
  state?: SceneState
}) {
  const ref = useRef<THREE.LineSegments>(null)

  const geometry = useMemo(() => {
    // The source solid exists only to be converted to edges; free it straight
    // away rather than leaving an orphaned buffer on the GPU.
    const source = new THREE.IcosahedronGeometry(2.1, 1)
    const edges = new THREE.EdgesGeometry(source)
    source.dispose()
    return edges
  }, [])
  const material = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color('#3d5cff').convertSRGBToLinear(),
        transparent: true,
        opacity: 0.13,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame((_, delta) => {
    const lattice = ref.current
    if (!lattice) return

    const pointer = getPointer()

    if (animate) {
      lattice.rotation.y -= delta * 0.08
      lattice.rotation.z += delta * 0.03
    }
    lattice.rotation.x += (pointer.ny * 0.25 - lattice.rotation.x) * 0.03

    // The cage opens out and dissolves as the visitor scrolls past the hero.
    const expansion = 1 + state.scroll * 0.55
    lattice.scale.setScalar(expansion)
    material.opacity = 0.13 * state.reveal * (1 - state.scroll)
  })

  return <lineSegments ref={ref} geometry={geometry} material={material} />
}
