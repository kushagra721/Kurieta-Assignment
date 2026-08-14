/**
 * A single global pointer store.
 *
 * Every layer that needs the cursor — the custom cursor, the 3D scene, CSS
 * spotlight gradients — reads from this one object. The alternative (React
 * state, or a listener per component) would re-render the tree on every mouse
 * move and drop frames in the WebGL loop. Here, one passive listener writes to
 * a mutable record and one rAF loop eases it; consumers read it during their
 * own frame.
 */

export interface PointerState {
  /** Viewport pixels. */
  x: number
  y: number
  /** Normalised device coordinates, -1…1, y up. Eased. */
  nx: number
  ny: number
  /** Raw normalised target, before easing. */
  tx: number
  ty: number
  /** True once the user has actually moved a fine pointer. */
  active: boolean
}

const state: PointerState = {
  x: 0,
  y: 0,
  nx: 0,
  ny: 0,
  tx: 0,
  ty: 0,
  active: false,
}

let listening = false
let frame = 0
let subscribers = 0

function onPointerMove(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  state.x = event.clientX
  state.y = event.clientY
  state.tx = (event.clientX / window.innerWidth) * 2 - 1
  state.ty = -((event.clientY / window.innerHeight) * 2 - 1)
  state.active = true
}

function onPointerLeave() {
  state.tx = 0
  state.ty = 0
}

function tick() {
  // Critically-damped-feeling lerp: fast enough to feel connected, slow
  // enough that the 3D core never snaps.
  state.nx += (state.tx - state.nx) * 0.08
  state.ny += (state.ty - state.ny) * 0.08

  document.documentElement.style.setProperty('--pointer-x', `${state.x}px`)
  document.documentElement.style.setProperty('--pointer-y', `${state.y}px`)

  frame = requestAnimationFrame(tick)
}

/**
 * Starts the shared listener. Reference-counted, so the last consumer to
 * unmount tears the listener and rAF loop down.
 */
export function subscribePointer(): () => void {
  subscribers += 1

  if (!listening) {
    listening = true
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onPointerLeave, { passive: true })
    frame = requestAnimationFrame(tick)
  }

  return () => {
    subscribers -= 1
    if (subscribers > 0 || !listening) return
    listening = false
    window.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('pointerleave', onPointerLeave)
    cancelAnimationFrame(frame)
  }
}

/** Read-only access to the live pointer. Never mutate the returned object. */
export function getPointer(): Readonly<PointerState> {
  return state
}
