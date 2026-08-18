import { useEffect, useRef, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type * as THREE from 'three'
import { AdaptiveDpr, Preload } from '@react-three/drei'
import { gsap, ScrollTrigger } from '../../animations/motion'
import { SCENE_BUDGETS, type SceneBudget } from '../../lib/device'
import { subscribePointer } from '../../lib/pointer'
import { useExperience } from '../../hooks/useExperience'
import { Effects } from './Effects'
import { StageDirector } from './StageDirector'
import { Core } from './objects/Core'
import { Gallery } from './objects/Gallery'
import { Helix } from './objects/Helix'
import { Lattice } from './objects/Lattice'
import { ParticleField } from './objects/ParticleField'
import { Ribbon } from './objects/Ribbon'
import { ServiceNodes } from './objects/ServiceNodes'
import { Shards } from './objects/Shards'
import { ACT, ACT_SPACING, actOrigin, resetStage, stage } from './stageState'

/**
 * Places the hero's sculpture inside the page's layout, not just the viewport.
 *
 * On a wide screen the composition is asymmetric: the headline holds the left,
 * the core sits right of centre and slightly high, and the two overlap only at
 * the edges. On portrait screens there is no room for that, so the object
 * recentres and drops behind the type as atmosphere instead of a subject.
 *
 * Doing this in one place keeps the individual objects ignorant of layout.
 */
function HeroComposition({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  const { size } = useThree()

  useFrame(() => {
    const group = ref.current
    if (!group) return

    const wide = size.width / size.height > 1.25
    const targetX = wide ? 1.45 : 0
    const targetY = wide ? 0.25 : 0.45
    const targetScale = (wide ? 0.82 : 0.7) * (1 - stage.hero * 0.12)

    group.position.x += (targetX - group.position.x) * 0.08
    group.position.y += (targetY - group.position.y) * 0.08
    group.scale.setScalar(group.scale.x + (targetScale - group.scale.x) * 0.08)
  })

  return (
    <group ref={ref} scale={0.82}>
      {children}
    </group>
  )
}

/**
 * The six installations, laid out down the Z axis.
 *
 * Split out from `Stage` purely so it can sit inside the Canvas and use
 * `useThree`. Every act decides its own presence from `actWeight`, so this
 * component has no conditionals in it at all — nothing here knows which section
 * the visitor is reading.
 */
function Acts({ budget, animate }: { budget: SceneBudget; animate: boolean }) {
  return (
    <>
      <group position={actOrigin(ACT.HERO)}>
        <HeroComposition>
          <Core
            detail={budget.coreDetail}
            withGlow={budget.glowShell}
            animate={animate}
            act={ACT.HERO}
          />
          {budget.orbitRing && <Lattice animate={animate} act={ACT.HERO} />}
          {budget.shardCount > 0 && (
            <Shards count={budget.shardCount} animate={animate} act={ACT.HERO} />
          )}
        </HeroComposition>
      </group>

      <Ribbon segments={budget.ribbonSegments} animate={animate} />

      <ServiceNodes count={5} detail={budget.nodeDetail} animate={animate} />

      <Gallery segments={budget.gallerySegments} animate={animate} />

      <Helix count={budget.helixCount} animate={animate} />

      {/* The closing beat: the form the visitor met at the top, at rest.
          Offset left so it sits in the gutter between the invitation and the
          contact form rather than behind the fields — a sculpture behind live
          inputs is a legibility problem dressed up as craft. */}
      <group position={[-0.95, 0, actOrigin(ACT.CONTACT)[2]]}>
        <Core
          detail={budget.coreDetail}
          withGlow={budget.glowShell}
          animate={animate}
          act={ACT.CONTACT}
          variant="calm"
        />
        {budget.orbitRing && <Lattice animate={animate} act={ACT.CONTACT} scrollDriven={false} />}
      </group>

      {/* Not an act — the space all six of them hang in. */}
      <ParticleField count={budget.particleCount} animate={animate} />
    </>
  )
}

/**
 * The page-wide WebGL stage.
 *
 * One canvas, mounted once, fixed behind the whole document. The alternative —
 * a canvas per section — would mean a WebGL context, a render loop and a
 * shader compile per section, and the visitor would feel every one of them as a
 * hitch on scroll. Here the acts are 15 world units apart and the camera flies
 * between them, so section transitions cost exactly one camera move.
 *
 * The whole module is code split (see `App.tsx`) — the Three.js runtime never
 * blocks first paint.
 */
export function Stage() {
  const { tier, dpr, allowMotion } = useExperience()
  const budget = SCENE_BUDGETS[tier]

  // The stage fades itself in once the preloader hands over, matching the
  // hero copy's entrance instead of popping in fully lit.
  useEffect(() => {
    const tween = gsap.to(stage, {
      reveal: 1,
      duration: allowMotion ? 1.8 : 0.01,
      ease: 'power2.out',
      delay: allowMotion ? 0.15 : 0,
    })
    return () => {
      tween.kill()
      resetStage()
    }
  }, [allowMotion])

  useEffect(subscribePointer, [])

  useEffect(() => {
    if (!import.meta.env.DEV) return
    // Handy for driving the stage from the console / a screenshot harness.
    ;(window as unknown as { __stage?: typeof stage }).__stage = stage
  }, [])

  // One trigger for the whole document, feeding scroll velocity to the render
  // loop. Velocity drives the camera roll, the ribbon's swell, the gallery's
  // bow and the chromatic fringing — it is the thread that makes the entire
  // scene feel like it is being pushed by the visitor rather than played at them.
  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        stage.velocity = Math.max(-1, Math.min(1, self.getVelocity() / 2600))
      },
    })
    return () => trigger.kill()
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
      data-stage
    >
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0, 5.4], fov: 42, near: 0.1, far: ACT_SPACING * 8 }}
        gl={{
          antialias: tier === 'high',
          alpha: true,
          powerPreference: 'high-performance',
          // Nothing reads back from the buffer; letting the driver discard it
          // saves a copy every frame.
          preserveDrawingBuffer: false,
        }}
        // R3F drops resolution rather than frame rate when the GPU falls behind.
        performance={{ min: 0.4, max: 1, debounce: 200 }}
        // Interaction is read from the shared pointer store, so the canvas never
        // needs to swallow events — text stays selectable and the CTAs stay
        // clickable straight through it.
        style={{ pointerEvents: 'none' }}
      >
        <StageDirector animate={allowMotion} />
        <Acts budget={budget} animate={allowMotion} />

        <Effects tier={tier} />
        <AdaptiveDpr pixelated />
        <Preload all />
      </Canvas>
    </div>
  )
}

export default Stage
