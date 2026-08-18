import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GALLERY_FRAGMENT, GALLERY_VERTEX } from '../shaders/stage.glsl'
import { CASE_STUDIES } from '../../../data/work'
import { getPointer } from '../../../lib/pointer'
import { ACT, actOrigin, actWeight, stage } from '../stageState'

/** Spacing between cards along the arc, in world units. */
const PITCH = 4.6
/** How far the wall curves away at its edges. */
const CURVE = 0.14
/**
 * The wall is deliberately larger than the DOM card row and set behind it. The
 * cards are the readable layer; this is the room they are hanging in, seen
 * above them and through the gaps between them.
 */
const PLANE = { width: 4.2, height: 2.7 }

/**
 * The two brand signals, in the four combinations the case studies use. The
 * palettes match the DOM cover artwork so the 3D gallery and the cards are
 * recognisably the same system rather than two unrelated pieces of art.
 */
const PALETTES: Record<string, [THREE.Color, THREE.Color]> = {
  signal: [new THREE.Color('#3d5cff'), new THREE.Color('#8fa1ff')],
  spark: [new THREE.Color('#ff2d62'), new THREE.Color('#ff90aa')],
  dual: [new THREE.Color('#3d5cff'), new THREE.Color('#ff2d62')],
  ice: [new THREE.Color('#6b84ff'), new THREE.Color('#b4bdda')],
}

interface CardUniforms {
  uTime: { value: number }
  uSeed: { value: number }
  uHover: { value: number }
  uWeight: { value: number }
  uVelocity: { value: number }
  uColorA: { value: THREE.Color }
  uColorB: { value: THREE.Color }
}

/**
 * The work act — the portfolio as a curved wall in space.
 *
 * The brief asks for work that can be *previewed through motion*, so the same
 * scroll that moves the DOM gallery sideways flies this wall past the camera.
 * The card nearest the centre of the frame lights itself; hovering a DOM card
 * overrides that and lights its counterpart here, which is what ties the two
 * layers into one gallery instead of a page with a background.
 *
 * Every cover is generated in the fragment shader from the study's seed, so the
 * whole wall costs five draw calls and zero bytes of network.
 */
export function Gallery({ segments, animate }: { segments: number; animate: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const trackRef = useRef<THREE.Group>(null)

  const geometry = useMemo(
    () => new THREE.PlaneGeometry(PLANE.width, PLANE.height, segments, Math.round(segments * 0.66)),
    [segments],
  )

  const cards = useMemo(
    () =>
      CASE_STUDIES.map((study, index) => {
        const [a, b] = PALETTES[study.palette] ?? PALETTES.signal
        const uniforms: CardUniforms = {
          uTime: { value: 0 },
          uSeed: { value: study.seed * 0.37 },
          uHover: { value: 0 },
          uWeight: { value: 0 },
          uVelocity: { value: 0 },
          uColorA: { value: a.clone().convertSRGBToLinear() },
          uColorB: { value: b.clone().convertSRGBToLinear() },
        }

        const material = new THREE.ShaderMaterial({
          vertexShader: GALLERY_VERTEX,
          fragmentShader: GALLERY_FRAGMENT,
          uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        })

        return { index, study, uniforms, material }
      }),
    [],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      for (const card of cards) card.material.dispose()
    },
    [geometry, cards],
  )

  const span = (cards.length - 1) * PITCH

  useFrame((frame, delta) => {
    const group = groupRef.current
    const track = trackRef.current
    if (!group || !track) return

    const weight = actWeight(ACT.WORK) * stage.reveal
    group.visible = weight > 0.002
    if (!group.visible) return

    const time = animate ? frame.clock.elapsedTime : 0
    const pointer = getPointer()

    // The wall travels with the DOM gallery, offset so the run starts on the
    // first card and ends on the last.
    const travel = -span / 2 + stage.gallery * span
    track.position.x += (-travel - track.position.x) * 0.09

    for (const card of cards) {
      const x = card.index * PITCH - span / 2
      // Distance from the centre of frame, in cards.
      const distance = Math.abs(x + track.position.x) / PITCH

      // Nearest-to-centre lights by default; a DOM hover overrides it.
      const focused =
        stage.caseIndex >= 0 ? (stage.caseIndex === card.index ? 1 : 0) : Math.max(0, 1 - distance)

      card.uniforms.uTime.value = time
      card.uniforms.uWeight.value = weight
      card.uniforms.uVelocity.value = stage.velocity
      card.uniforms.uHover.value +=
        (focused - card.uniforms.uHover.value) * Math.min(1, delta * 5)
    }

    if (animate) group.rotation.y = Math.sin(time * 0.09) * 0.05
    group.rotation.x += (pointer.ny * 0.14 - group.rotation.x) * 0.04
    // Only the pointer lean is eased here; the framing offset is static.
    group.position.x += (pointer.nx * 0.35 - group.position.x) * 0.04
    // Recedes as it fades, cancelling the growth from the approaching camera.
    group.scale.setScalar(0.45 + weight * 0.55)
  })

  return (
    <group position={actOrigin(ACT.WORK)}>
      {/* Placed statically rather than eased into position: the wall rides the
          band *above* the DOM card row, and easing a fixed offset every frame
          only means the composition is wrong for the first second of the act.
          Two galleries fighting for one rectangle reads as a bug; two stacked
          in depth reads as one room with a card wall standing in it. */}
      <group ref={groupRef} position={[0, 1.95, -2.6]}>
        <group ref={trackRef}>
          {cards.map((card) => {
            const x = card.index * PITCH - span / 2
            return (
              <mesh
                key={card.study.id}
                geometry={geometry}
                material={card.material}
                position={[x, Math.sin(card.index * 1.4) * 0.22, -Math.abs(x) * CURVE]}
                // Each card turns to face the centre of the arc, so the wall
                // wraps around the visitor instead of lying flat.
                rotation={[0, -x * CURVE * 0.55, 0]}
              />
            )
          })}
        </group>
      </group>
    </group>
  )
}
