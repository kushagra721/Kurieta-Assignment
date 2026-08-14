/**
 * The bridge between scroll/interaction and the render loop.
 *
 * ScrollTrigger writes here; `useFrame` reads here. Deliberately a plain
 * mutable object rather than React state or a store with subscriptions —
 * anything that triggers a re-render at 60fps would defeat the point. Nothing
 * in the WebGL tree re-renders after mount; it only re-*draws*.
 *
 * Objects take their state object as a prop rather than importing this one, so
 * the same `Core` can be driven by the hero's live scroll or by a fixed state
 * elsewhere on the page without knowing the difference.
 */
export interface SceneState {
  /** 0 at the top of the hero, 1 once the hero has fully scrolled away. */
  scroll: number
  /** Decaying 1 → 0 impulse, fired on pointer press. */
  pulse: number
  /** Master fade, driven by the preloader handoff. */
  reveal: number
}

/** The hero's live state. */
export const heroSceneState: SceneState = {
  scroll: 0,
  pulse: 0,
  reveal: 0,
}

/** For scenes that are always fully present and ignore page scroll. */
export const staticSceneState: SceneState = {
  scroll: 0,
  pulse: 0,
  reveal: 1,
}

export function firePulse() {
  heroSceneState.pulse = 1
}

/** Frame-rate independent decay for the click impulse. */
export function decayPulse(state: SceneState, delta: number) {
  if (state.pulse > 0.0001) {
    state.pulse = Math.max(0, state.pulse - delta * 1.35)
  }
}
