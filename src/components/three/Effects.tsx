import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing'
import { BlendFunction, type ChromaticAberrationEffect } from 'postprocessing'
import * as THREE from 'three'
import type { PerformanceTier } from '../../lib/device'
import { stage } from './stageState'

/**
 * The grade.
 *
 * The scene is authored dark and self-lit, so the composer's job is not to add
 * light but to make the light that is already there behave like a lens: bloom
 * where the signal crests, a whisper of chromatic fringing that opens up when
 * the visitor scrolls hard, grain to kill banding in the near-black gradients,
 * and a vignette to hold the eye in the middle of the frame.
 *
 * It is the single most expensive thing on the page, so it is tier-gated: high
 * tier gets the full chain, medium gets bloom and vignette only, and low tier
 * gets none of it and never pays for the extra full-screen passes.
 */
export function Effects({ tier }: { tier: PerformanceTier }) {
  const aberration = useRef<ChromaticAberrationEffect>(null)

  useFrame(() => {
    const offset = aberration.current?.offset
    if (!offset) return
    // Fringing tracks scroll velocity: still page, clean image; fast scroll,
    // the lens starts to give. Damped so it settles rather than flickers.
    const target = 0.0004 + Math.min(0.0022, Math.abs(stage.velocity) * 0.0026)
    offset.x += (target - offset.x) * 0.12
    offset.y = offset.x * 0.6
  })

  if (tier === 'low') return null

  return (
    <EffectComposer
      // The scene is drawn into a float buffer so bloom has real highlight
      // headroom instead of clipping at white.
      multisampling={0}
      enableNormalPass={false}
    >
      <Bloom
        intensity={tier === 'high' ? 0.72 : 0.5}
        // Only the crests bloom. A low threshold here is what turns a premium
        // dark scene into a glowing smear.
        luminanceThreshold={0.28}
        luminanceSmoothing={0.32}
        mipmapBlur
        radius={0.72}
      />

      {tier === 'high' && (
        <ChromaticAberration ref={aberration} offset={new THREE.Vector2(0.0004, 0.00024)} />
      )}

      {tier === 'high' && (
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.28} />
      )}

      <Vignette eskil={false} offset={0.28} darkness={0.72} />
    </EffectComposer>
  )
}
