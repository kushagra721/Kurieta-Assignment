/**
 * The page-wide stage state.
 *
 * `sceneState` (its predecessor) described one scene inside the hero. This
 * describes the whole document: which act the visitor is standing in, how fast
 * they are travelling, and which DOM element they are pointing at. ScrollTrigger
 * and React event handlers write here; `useFrame` reads here.
 *
 * Deliberately a plain mutable object. Anything that re-rendered React at 60fps
 * would defeat the point — nothing in the WebGL tree re-renders after mount, it
 * only re-*draws*.
 */

/**
 * The five acts of the page. The 3D stage is continuous: objects do not mount
 * and unmount per section, they fade against each other as `act` slides between
 * these values, so the scene reads as one camera move rather than five scenes.
 */
export const ACT = {
  HERO: 0,
  STORY: 1,
  SERVICES: 2,
  WORK: 3,
  PROCESS: 4,
  CONTACT: 5,
} as const

export type ActId = (typeof ACT)[keyof typeof ACT]

/**
 * How far apart the acts stand in world space.
 *
 * The acts are not swapped in and out of one location — they are six separate
 * installations laid out in a line, and the camera flies down that line as the
 * visitor scrolls. That is why the page reads as one continuous space: the
 * depth between sections is real, not cross-faded.
 */
export const ACT_SPACING = 15

/** World-space origin of an act. Objects position themselves against this. */
export function actOrigin(id: number): [number, number, number] {
  return [0, 0, -ACT_SPACING * id]
}

export interface StageState {
  /** Where the stage currently *is* — eased, fractional, never snaps. */
  act: number
  /** Where the stage is being asked to go, written by section triggers. */
  actTarget: number
  /** 0 at the top of the hero, 1 once the hero has fully scrolled away. */
  hero: number
  /** 0 → 1 across the pinned work gallery. */
  gallery: number
  /** Index of the open service row, or -1. */
  service: number
  /** Index of the case study under the cursor, or -1. */
  caseIndex: number
  /** Signed, damped scroll velocity, roughly -1…1. */
  velocity: number
  /** Master fade, driven by the preloader handoff. */
  reveal: number
  /** Decaying 1 → 0 impulse, fired on pointer press. */
  pulse: number
}

export const stage: StageState = {
  act: ACT.HERO,
  actTarget: ACT.HERO,
  hero: 0,
  gallery: 0,
  service: 0,
  caseIndex: -1,
  velocity: 0,
  reveal: 0,
  pulse: 0,
}

/**
 * How far, in acts, an installation stays visible either side of its station.
 *
 * This number is not a taste decision — it is geometry. The camera sits
 * `distance` units in front of a station and the stations are `ACT_SPACING`
 * apart, so travelling one act moves the camera *through* the installation it
 * is leaving, at roughly a third of the way across. An act still lit at that
 * point does not read as depth; it fills the frame and sits on top of the copy.
 *
 * So the falloff has to finish before the camera arrives. The cost is a brief
 * moment mid-transition where neither station is lit and only the particle
 * field carries the frame — which is a dissolve, and reads as one.
 */
const ACT_FALLOFF = 0.32

/**
 * How present an act's objects should be, given where the stage is standing.
 *
 * At `act === id` the objects are fully lit and they are gone by the time the
 * camera has covered a third of the distance to the next station, so at most
 * one crossfade is ever running. That single rule is what keeps six sets of
 * objects from ever piling up in the same frame.
 */
export function actWeight(id: number, at: number = stage.act): number {
  const distance = Math.abs(at - id)
  if (distance >= ACT_FALLOFF) return 0
  const t = 1 - distance / ACT_FALLOFF
  // Smoothstep, so objects ease in and out of the composition rather than
  // ramping linearly through it.
  return t * t * (3 - 2 * t)
}

/** True when an act contributes nothing this frame — used to skip its work. */
export function actIdle(id: number): boolean {
  return actWeight(id) <= 0.001
}

export function firePulse() {
  stage.pulse = 1
}

/** Frame-rate independent decay for the click impulse. */
export function decayPulse(delta: number) {
  if (stage.pulse > 0.0001) {
    stage.pulse = Math.max(0, stage.pulse - delta * 1.35)
  }
}

/** Reset — used when the stage unmounts so a remount starts clean. */
export function resetStage() {
  stage.act = ACT.HERO
  stage.actTarget = ACT.HERO
  stage.hero = 0
  stage.gallery = 0
  stage.service = 0
  stage.caseIndex = -1
  stage.velocity = 0
  stage.reveal = 0
  stage.pulse = 0
}
