/**
 * Capability detection.
 *
 * The 3D scene is authored once and then scaled down by tier, so a mid-range
 * phone gets the same visual idea at a cost it can actually pay. Detection is
 * deliberately cheap and synchronous — it runs before first paint.
 */

export type PerformanceTier = 'high' | 'medium' | 'low'

export interface DeviceProfile {
  tier: PerformanceTier
  /** Fine pointer available — gates the custom cursor and hover-only affordances. */
  hasFinePointer: boolean
  /** WebGL2 (or WebGL) context obtainable at all. */
  supportsWebGL: boolean
  /** Device pixel ratio, already clamped for the tier. */
  dpr: [number, number]
  prefersReducedMotion: boolean
  /** Save-Data is on, or the connection is too slow to justify the 3D chunk. */
  prefersLightPayload: boolean
}

interface NetworkInformation {
  saveData?: boolean
  effectiveType?: string
}

/**
 * The WebGL runtime is ~220KB gzipped. On a metered or 2G connection that is a
 * real cost paid by someone who did not ask for it, so the scene is dropped
 * entirely and the CSS atmosphere carries the hero instead.
 */
function detectLightPayload(): boolean {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
  if (!connection) return false
  if (connection.saveData) return true
  return connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g'
}

function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      canvas.getContext('webgl2') ??
        canvas.getContext('webgl') ??
        canvas.getContext('experimental-webgl'),
    )
  } catch {
    return false
  }
}

function detectTier(hasFinePointer: boolean): PerformanceTier {
  const cores = navigator.hardwareConcurrency ?? 4
  // `deviceMemory` is Chromium-only; absence is treated as "unknown, assume ok".
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  const smallViewport = Math.min(window.innerWidth, window.innerHeight) < 640

  if (cores <= 4 || memory <= 4) return 'low'
  if (!hasFinePointer || smallViewport || cores <= 6) return 'medium'
  return 'high'
}

export function getDeviceProfile(): DeviceProfile {
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const tier = detectTier(hasFinePointer)

  // Above ~2x, extra device pixels buy nothing on a soft, glow-heavy scene but
  // cost quadratically. Low tier is capped at 1x.
  const dpr: [number, number] = tier === 'low' ? [1, 1] : tier === 'medium' ? [1, 1.5] : [1, 2]

  return {
    tier,
    hasFinePointer,
    supportsWebGL: detectWebGL(),
    dpr,
    prefersReducedMotion,
    prefersLightPayload: detectLightPayload(),
  }
}

/** Per-tier budget for the hero scene. Consumed by the Three.js layer. */
export interface SceneBudget {
  /** Icosahedron subdivision level of the core. */
  coreDetail: number
  particleCount: number
  shardCount: number
  /** Whether the additive glow shell is rendered. */
  glowShell: boolean
  /** Whether the orbiting ring renders. */
  orbitRing: boolean
}

export const SCENE_BUDGETS: Record<PerformanceTier, SceneBudget> = {
  high: { coreDetail: 5, particleCount: 2400, shardCount: 28, glowShell: true, orbitRing: true },
  medium: { coreDetail: 4, particleCount: 1100, shardCount: 16, glowShell: true, orbitRing: true },
  low: { coreDetail: 3, particleCount: 500, shardCount: 8, glowShell: false, orbitRing: false },
}
