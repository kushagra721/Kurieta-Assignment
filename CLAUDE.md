# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Vite dev server
npm run build      # tsc -b (typecheck, blocking) then vite build
npm run preview    # serve dist/
npm run lint       # oxlint
npx tsc -b --force # typecheck alone, without a build
```

**There is no test suite.** Changes are verified by driving the page in a browser, not by asserting
in Node. `npm run build` typechecks first, so a type error fails the build.

## What this is

A single-page, 3D-animated marketing homepage for Kurieta (a consulting/branding/technology
company), built for a hiring assignment. React 19 + TypeScript (strict) + Vite, Three.js via React
Three Fiber + postprocessing, GSAP/ScrollTrigger/SplitText, Lenis, Framer Motion (one component),
Tailwind v4. No router, no backend, no data fetching.

Scrolling the page is a single continuous camera flight through six 3D installations, one per
narrative beat. Read `../README.md` for the design rationale and measured performance figures —
note that it sits in the parent directory, outside this git repository.

## Architecture: the invariants that matter

These are the things you can only learn by reading several files at once. Breaking any of them
regresses the two criteria this project is optimised for — frame rate and payload.

### 1. Nothing re-renders on scroll or pointer move

This is the central contract. Three mechanisms enforce it:

- **`src/lib/pointer.ts`** — one global pointer store. A single passive listener and a single rAF
  loop, reference-counted via `subscribePointer()`. The custom cursor, the CSS spotlight variables
  and the WebGL scene all read the same mutable object.
- **`src/components/three/stageState.ts`** — the scroll/interaction bridge. ScrollTrigger *writes*
  it, `useFrame` *reads* it. Nothing in the WebGL tree re-renders after mount; it only re-*draws*.
  `Services` and `Work` also write to it (`stage.service`, `stage.caseIndex`, `stage.gallery`) from
  plain handlers and effects — never through state the 3D tree subscribes to.
- **DOM-side**, the same rule: `Header` scroll behaviour, `CountUp` and the `Work` progress bar
  write directly to GSAP or `element.style`, never through `setState`.

**Never introduce React state driven by scroll position or pointer position.**

### 2. One canvas, six acts — and objects own their materials

There is **exactly one WebGL context** (`Stage.tsx`), fixed behind the whole document and mounted
from `App`. The six acts are installations laid out down −Z, `ACT_SPACING` apart; the camera flies
between them. Two rules follow:

- **A scene object takes an `act` prop and derives its own presence** from `actWeight(act)`, then
  early-returns from `useFrame` when that weight is below the visibility threshold. It never asks
  which section is on screen. Sections declare *which act they are* via `useStageAct` and nothing
  else. To add an act, extend `ACT`, give it an origin, and register a section — no object needs to
  know.
- **Build geometry and material in `useMemo` and pass them as `<mesh geometry={…} material={…} />`.**
  Do **not** declare `<shaderMaterial uniforms={…} />` in JSX and then write to that uniforms object
  from `useFrame`. The object the material ends up using is not guaranteed to be the one you kept a
  reference to, and when it is not, every per-frame write is silently discarded — the scene freezes
  at its initial uniform values and looks like a deliberate still. This has already cost an
  afternoon here.

`ACT_FALLOFF` in `stageState.ts` is geometry, not taste: the camera passes *through* the
installation it is leaving about a third of the way to the next station, so an act must be fully
faded before then or it fills the frame on top of the copy.

### 3. Capability tiers drive a budget; objects contain no device branching

`src/lib/device.ts` resolves tier/DPR/pointer/motion once → `ExperienceProvider` → `useExperience()`.
`SCENE_BUDGETS` maps tier to geometry detail, particle count, shard count and which layers render.
The 3D components just consume the numbers. **New quality knobs belong in `SceneBudget`, not in an
object's body.**

`allow3D` = WebGL available **and** not Save-Data/2G. `allowMotion` = not `prefers-reduced-motion`.

### 4. Motion is gated, and reduced motion is a contract

Every animated component early-returns on `!allowMotion` and renders its final readable state.
Under reduced motion Lenis is **not initialised at all** (`useSmoothScroll(allowMotion)`) — native
scrolling is left untouched. The 3D scene still renders, frozen and pointer-reactive.

If you add an animation, it must have a no-motion path that leaves content visible. A `gsap.from`
that never runs leaves the element correct; a `gsap.to` from an `opacity: 0` CSS default does not.

### 5. Lenis runs on the GSAP ticker

`src/lib/smoothScroll.ts` owns a module singleton and drives `lenis.raf` from `gsap.ticker`, so
scroll, ScrollTrigger and every tween advance on the same frame. **Do not add a second rAF loop**
and do not instantiate Lenis anywhere else. Use `scrollTo()` / `stopScroll()` / `startScroll()`
from that module (the preloader and the mobile menu both lock scrolling through it).

### 6. The code-splitting boundary is load-bearing

`Stage` and `ActRail` are the only `lazy()` imports. `Stage` is the only route to `three` /
`@react-three/*` / `postprocessing`; `ActRail` is the only route to `motion` (Framer). **Anything
that imports Three.js or Framer Motion from outside those boundaries lands on the critical path.**
Both mount only after the preloader hands off, so neither competes with first paint.

Framer is deliberately **absent from `manualChunks`** in `vite.config.ts`: naming it earns it a
`modulepreload` link in the entry HTML, which fetches ~130KB on first paint for a rail that cannot
appear yet. Leave it unnamed so it rides inside the `ActRail` chunk.

The stage renders for the whole scroll rather than stopping when the hero leaves — that is the
price of a continuous camera flight. It is repaid by the act budget (an act below the visibility
threshold does no per-frame work at all), `AdaptiveDpr`, and R3F's `performance.min`.

### 7. Design tokens

`src/styles/tokens.css` holds a Tailwind v4 `@theme` block. Notable consequences:

- `--color-*`, `--font-*` and `--ease-*` **generate utilities**: `text-ink-300`, `font-display`,
  `ease-out-expo`, `ease-out-quint`.
- `--duration-*` is **not** a v4 theme namespace, so `duration-ui` does not exist. Use numeric
  Tailwind durations (`duration-500`).
- Layout physics (`--gutter`, `--section-y`, `--shell-max`, `--rule`) live on `:root` *outside*
  `@theme` and are referenced as `px-[var(--gutter)]`, `border-[var(--rule)]`.
- Every ink used for text is chosen to clear 4.5:1 on `--color-ink-950`. Changing the ramp means
  re-checking contrast.

### 8. Content lives in `src/data/`

Sections are presentational. Copy, services, case studies, process steps and nav all come from
`src/data/`.

## Conventions

- **No image assets, anywhere.** Case-study and service artwork is `GenerativeVisual` — deterministic
  inline SVG from a seeded PRNG. Add a seed, not a file.
- **Reuse the motion primitives** (`Reveal`, `SplitHeading`, `Parallax`) so the page keeps one easing
  curve and one trigger point. Build a bespoke timeline only for genuinely bespoke choreography.
- **Dispose Three resources created outside JSX.** Geometries/materials built in `useMemo` need an
  explicit `useEffect` cleanup; Three never frees GPU memory on its own.
- **Pin sparingly.** Only the manifesto and the work gallery pin. Work's pin is `gsap.matchMedia`
  gated to ≥1024px — horizontal pinning on touch fights the user's own gesture.
- **`three` is pinned to 0.182.0 deliberately.** Newer releases deprecate `THREE.Clock`, which R3F
  still constructs, producing a console warning. Un-pin only once R3F moves to `THREE.Timer`.

## Gotchas that have already cost time here

- **GSAP colour tweens need literal hex, not `var(--…)`.** Handed an unresolved custom property GSAP
  takes a path of its own — in `Manifesto` it swung the midpoint through a teal that exists nowhere
  in the palette.
- **Two display utilities on one element resolve by stylesheet order, not attribute order.** Passing
  `hidden` via `className` to a component whose base classes include `inline-flex` does nothing.
  Gate visibility on a wrapper element.
- **`rotate-45` on a container inflates its bounding box by √2** and reads as phantom overflow.
  Rotate the glyph, not the disc.
- **Absolutely positioned decorations need `overflow-hidden` on their section**, or they widen the
  document even though `body` has `overflow-x: clip`.
- **A pinned section reports a pinned rect**, so scripted `scrollTo(element)` will not land on it —
  scroll to a pixel offset when testing the manifesto or the work gallery.
- **The `Wordmark` sphere position compensates for the mark's negative tracking**, and `leading-none`
  is pinned on that span on purpose. A caller overriding line-height moves the sphere off the stem.
- **`isolate` on the app root is load-bearing.** The stage sits at `-z-10`, and `body` carries an
  opaque background. Without a stacking context on the root wrapper, the body's background paints
  *after* the root's negative-z-index children and the canvas is invisible — rendering perfectly,
  drawing every frame, and completely hidden. The old hero canvas only escaped this because it
  lived inside `section#hero`, which is `isolate`.
- **`onToggle` alone does not keep the act mapping honest.** A jump straight into the middle of a
  section (chapter rail, anchor link, reload at depth) can land without a toggle ever firing.
  `useStageAct` re-claims on `onUpdate` and `onRefresh` as well; keep that.

## Verification bar

Before calling UI work done, check in a real browser:

- No horizontal scroll from 320px to 1920px (`document.documentElement.scrollWidth <= innerWidth`)
- Console clean in dev **and** in `npm run preview`
- `prefers-reduced-motion: reduce` leaves nothing faded or hidden
- Text contrast measured against resolved backgrounds, not eyeballed

## Content integrity

The site is a speculative build and says so. Statistics are labelled illustrative in visible copy,
the trust strip runs industry names rather than borrowed client logos, and the contact form states
that nothing is transmitted. **Do not "polish" these into claims that read as real** — the honesty is
deliberate, not placeholder text awaiting replacement.
