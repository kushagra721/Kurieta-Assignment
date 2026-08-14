import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, Preload } from '@react-three/drei'
import { gsap } from '../../animations/motion'
import { SCENE_BUDGETS } from '../../lib/device'
import { subscribePointer } from '../../lib/pointer'
import { useExperience } from '../../hooks/useExperience'
import { CameraRig } from './CameraRig'
import { CompositionGroup } from './CompositionGroup'
import { Core } from './objects/Core'
import { Lattice } from './objects/Lattice'
import { ParticleField } from './objects/ParticleField'
import { Shards } from './objects/Shards'
import { heroSceneState } from './sceneState'

/**
 * The WebGL layer for the hero.
 *
 * Everything expensive is decided here and passed down as a budget, so the
 * objects themselves contain no device branching. The whole module is code
 * split (see `Hero.tsx`) — the Three.js runtime never blocks first paint.
 *
 * `frameloop` is the single biggest performance lever on the page: once the
 * hero scrolls away the renderer stops completely rather than drawing frames
 * nobody can see.
 */
export function HeroScene({ active }: { active: boolean }) {
  const { tier, dpr, allowMotion } = useExperience()
  const budget = SCENE_BUDGETS[tier]

  // The scene fades itself in once the preloader hands over, matching the
  // hero copy's entrance instead of popping in fully lit.
  useEffect(() => {
    const tween = gsap.to(heroSceneState, {
      reveal: 1,
      duration: allowMotion ? 1.8 : 0.01,
      ease: 'power2.out',
      delay: allowMotion ? 0.15 : 0,
    })
    return () => {
      tween.kill()
      heroSceneState.reveal = 0
    }
  }, [allowMotion])

  useEffect(subscribePointer, [])

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      camera={{ position: [0, 0, 5.6], fov: 42, near: 0.1, far: 40 }}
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
      <CameraRig animate={allowMotion} />

      <CompositionGroup>
        <Core detail={budget.coreDetail} withGlow={budget.glowShell} animate={allowMotion} />
        {budget.orbitRing && <Lattice animate={allowMotion} />}
        {budget.shardCount > 0 && <Shards count={budget.shardCount} animate={allowMotion} />}
      </CompositionGroup>

      {/* The field stays centred on the viewport — it is the space the
          sculpture sits in, not part of the sculpture. */}
      <ParticleField count={budget.particleCount} animate={allowMotion} />

      <AdaptiveDpr pixelated />
      <Preload all />
    </Canvas>
  )
}

export default HeroScene
