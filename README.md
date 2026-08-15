# Kurieta — 3D Animated Homepage

A production-quality, fully 3D-animated homepage for **Kurieta**, a boutique consulting, branding,
marketing and technology company. Built from a blank canvas for the Full-Stack Developer practical
assignment.

**Live:** _add deployment URL_ · **Repository:** _add repository URL_

---

## Tech stack

| Layer          | Choice                                             | Why                                                                                                                    |
| -------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Framework      | **React 19** + **TypeScript** (strict)             | One page, no routing, no server data — a SPA is the honest shape. Strict TS because the shader/scene layer benefits most from it. |
| Build          | **Vite 8**                                         | Fast HMR, native code splitting at the dynamic-import boundary.                                                          |
| 3D             | **Three.js** + **React Three Fiber** + **drei**     | R3F lets the scene graph live in the component tree; drei supplies `AdaptiveDpr` and `Preload` and nothing else.          |
| Animation      | **GSAP** + **ScrollTrigger** + **SplitText**        | ScrollTrigger's pinning and `scrub` are the reason the scroll choreography holds together; SplitText ships with GSAP 3.13+. |
| Smooth scroll  | **Lenis**                                          | Driven by the GSAP ticker, not its own rAF loop.                                                                          |
| Styling        | **Tailwind CSS v4** (CSS-first `@theme`)           | Design tokens live in CSS and generate utilities, so the system has one source of truth.                                  |
| Icons          | **lucide-react**                                   | Six icons, tree-shaken.                                                                                                  |

No other runtime dependencies. No UI kit, no animation wrapper library, no icon font, no images.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build to dist/
npm run preview    # serve the production build
npm run lint
```

### Deploying

`vercel.json` and `netlify.toml` are both committed, with immutable cache headers for the
fingerprinted assets and fonts. The project lives in the `kurieta-web/` subdirectory of the
repository, so set that as the root directory when importing.

```bash
# Vercel
npx vercel --prod

# Netlify
npx netlify deploy --prod
```

Build command `npm run build`, output directory `dist`, no environment variables required.

---

## Design approach

### The idea

Kurieta sits at the intersection of **strategy, creativity and technology**. The whole design is
built on making that intersection literal rather than stating it: a fluid, never-repeating form
(creativity) held inside a precise geometric lattice (structure), rendered by the technology itself.
The headline — _"Where strategy becomes advantage"_ — is drawn from the company's own promise of
"lasting competitive advantages".

### Colour — "Signal & Depth"

The brief's palette was the starting point, refined into a system rather than four swatches:

| Role       | Value                              | Notes                                                                    |
| ---------- | ---------------------------------- | ------------------------------------------------------------------------ |
| Ground     | `#05070E` → `#0A0E1F` (Midnight)   | The brief's Midnight, pulled darker for cinematic depth, with Midnight itself as the raised surface. |
| Signal     | `#3D5CFF` Electric Blue            | Structure, strategy, technology. Does the lighting work in the 3D scene.   |
| Spark      | `#FF2D62` Crimson                  | Creativity. Held back deliberately — an accent, never a second light.      |
| Paper      | `#F6F7FC`                          | Clarity.                                                                  |

Everything between is a **single blue-tinted neutral ramp**, which is what stops the greys going
muddy against a midnight ground and makes eleven surfaces read as one brand. Two saturated lights on
one object turns a sculpture into a plasma ball, so Crimson appears only where the surface both
crests and turns away — a moving edge of heat on a cold object.

Every ink used for text clears **4.5:1** against the ground; the ramp was lightened rather than the
type enlarged, because small tracked labels are load-bearing in this layout.

### Typography

Two families, self-hosted, latin subsets only:

- **Archivo** (variable, 300–800) — a grotesk that stays sharp at display sizes with tight negative
  tracking. Display, UI and body.
- **Instrument Serif Italic** — used on exactly **one word per headline**. The whole editorial voice
  of the brand lives in that single contrast; used more often it would become a mannerism.

Only the italic cut ships — the upright was 21KB nobody would ever see. The type scale is fluid
(`clamp()`) from 320px to 1920px, so there are no jumps between breakpoints.

---

## 3D approach

**File:** `src/components/three/` — kept entirely separate from UI code.

```
three/
├── HeroScene.tsx           Canvas, per-tier budget, frameloop control
├── ContactFlourish.tsx     A reduced echo beside the contact form
├── CameraRig.tsx           Pointer parallax, scroll dolly, responsive framing
├── CompositionGroup.tsx    Places the sculpture inside the page layout
├── sceneState.ts           The scroll/interaction bridge into the render loop
├── objects/                Core · Lattice · Shards · ParticleField
└── shaders/                Hand-written GLSL
```

### What was built, and why

**Everything is procedural.** No models, no textures, no HDR environment map — the scene has *zero*
asset bytes. That is what lets a scene this dense run on a phone.

- **The Core** — an icosahedron displaced by two octaves of 3D simplex noise in the vertex shader.
  The interesting part is the normal: rather than shipping the geometry's original normals (which
  would light a shape that is no longer there), the displaced surface is sampled three times — at
  the vertex and at two small steps along its tangent basis — and the true normal is recovered from
  the cross product. Three extra noise lookups per vertex buys correct, liquid-looking lighting on a
  mesh that is still only a few thousand triangles.
- **Lighting** — two analytic key lights plus a Fresnel term, written by hand. No image-based
  lighting, so the brand colours are literally in the light.
- **The glow** — an additive, back-faced shell instead of a post-processing bloom pass. A real bloom
  would mean render targets and extra full-screen draws, and would have to be resolution-halved on
  mobile anyway.
- **The Lattice** — a counter-rotating wireframe cage. One `LineSegments`, one draw call.
- **Shards** — an `InstancedMesh`; one draw call regardless of count, with orbits derived from the
  instance index so nothing needs storing.
- **Particles** — positions generated once on the CPU; all drift, pointer parallax and scroll
  recession happen in the vertex shader.

### Interaction

The scene responds to **cursor** (surface bulges toward the pointer, camera parallax, lattice tilt),
**scroll** (turbulence deepens, the cage expands and dissolves, the camera dollies through) and
**click/tap** (a one-shot ripple travelling out from the pointer-facing side).

### No React re-renders

`useFrame` reads from a plain mutable `sceneState` object that ScrollTrigger writes to, and from a
single global pointer store. Nothing in the WebGL tree re-renders after mount — it only re-*draws*.
Geometries and materials created outside JSX are disposed explicitly on unmount, since Three never
frees GPU memory on its own.

---

## Animation approach

One motion language, defined once in `src/animations/motion.ts` and shared by CSS and GSAP:
entrances on an **expo-out** family (arrive fast, settle slow), exits shorter and on an in-curve.

- **Lenis + GSAP** — Lenis is driven by `gsap.ticker` rather than its own rAF loop, so scroll
  position, ScrollTrigger and every tween advance on the **same frame**. Two rAF loops is the
  classic source of one-frame jitter between pinned 3D and DOM content.
- **Shared primitives** — `Reveal`, `SplitHeading` and `Parallax` mean one easing curve, one
  distance and one trigger point across the whole page. That consistency is what makes the scroll
  feel composed rather than like motion sprinkled on top.
- **Pinning is rationed.** Only two sections pin: the manifesto (one viewport height, while its own
  belief lights word by word) and the work gallery (vertical scroll driving horizontal movement).
  More than that and pinning starts fighting the user's scroll.
- **Everything else earns its place** — a scrubbed rail in Process, a clip-path handoff out of the
  preloader, `grid-template-rows` disclosures in Services, `scaleX` progress in Work.

### The preloader

Capped at ~1.15s, and it **races** `document.fonts.ready` — whichever finishes last wins, so it is
never artificially slow, and never gone before the type has swapped in and reflowed the headline.
It exits on a clip-path while the hero's entrance is already running underneath: the two overlap by
about 0.4s, so the join is a dissolve, not a cut.

---

## Performance

| Measured (gzip)               | Size       |
| ----------------------------- | ---------- |
| HTML + critical JS + CSS      | **~139KB** |
| Fonts (woff2, latin subset)   | ~56KB      |
| **Initial payload**           | **~195KB** |
| 3D runtime (lazy, after paint)| ~222KB     |

**Decisions that mattered:**

- **The WebGL runtime is off the critical path.** `HeroScene` is a dynamic import, mounted only
  *after* the preloader hands off — so the two never compete for the main thread during the most
  fragile moment of the load, and the headline and CTAs are interactive while Three.js is still
  arriving.
- **`frameloop` is the single biggest lever.** Once the hero scrolls away the renderer stops
  completely rather than drawing frames nobody can see.
- **No post-processing.** Traded a bloom pass for an additive shell — the same read at a fraction of
  the cost.
- **No images anywhere.** Case study and service artwork is generated as inline SVG from a seeded
  PRNG (`GenerativeVisual`): unique per project, zero requests, zero decode, crisp at any size, and
  structurally unable to drift off-palette.
- **One pointer listener for the whole page**, feeding the cursor, the CSS spotlights and the 3D
  scene. Per-component listeners would re-render the tree on every mouse move.
- **`quickTo`/`quickSetter`** for magnetics and the cursor, so a pointermove costs one property
  write rather than building a new tween.
- **CSS-only marquee** (duplicated track, `translate3d`) — runs on the compositor, costs nothing on
  the main thread.
- **Save-Data and 2G connections skip the 3D entirely.** ~220KB is a real cost to charge someone who
  explicitly asked us not to.

### Graceful degradation

Capability is detected once (`src/lib/device.ts`) and resolved into a tier that drives a **scene
budget** — the objects themselves contain no device branching:

| Tier       | Core detail | Particles | Shards | Glow shell | Lattice | DPR cap |
| ---------- | ----------- | --------- | ------ | ---------- | ------- | ------- |
| **High**   | 5           | 2400      | 28     | yes        | yes     | 2×      |
| **Medium** | 4           | 1100      | 16     | yes        | yes     | 1.5×    |
| **Low**    | 3           | 500       | 8      | no         | no      | 1×      |

Parallax is dropped entirely on low tier, and the manifesto stops pinning. R3F's `performance.min`
drops resolution rather than frame rate under load. **The visual concept survives at every tier** —
it gets simpler, never broken. Without WebGL at all, the CSS atmosphere carries the hero and
everything else is unaffected.

---

## Responsive design

Tested in a real browser at **320 / 375 / 480 / 768 / 1024 / 1280 / 1440 / 1920**, checking for
horizontal scroll, escaping boxes and text compressed narrower than it can render. There is no
horizontal scrolling at any width.

Mobile is designed, not shrunk:

- **The hero recomposes.** On desktop it is asymmetric — headline left, sculpture right of centre,
  with a *directional* scrim darkening the ground exactly where the copy sits rather than dimming
  the whole canvas and losing the depth. On portrait there is no room for that, so the object drops
  behind the type as atmosphere, at a smaller scale, with the scrim rotating to come from the bottom.
- **Work stops pinning below 1024px** and becomes a vertical list. Horizontal pinning on touch
  fights the user's own gesture and is the fastest way to make a good page feel broken.
- **Hover states have touch equivalents.** Services open on tap; case study detail is revealed by
  hover *and* `focus-within`, so it is reachable by keyboard and never hidden on touch.
- **The custom cursor and magnetic buttons never mount** without a fine pointer — gated on the
  device profile, not a breakpoint.
- Navigation becomes a full-screen dialog with scroll lock, Escape, a focus trap and focus
  restoration.

---

## Accessibility

Audited against the **rendered** page, not the source: every text node's computed colour measured
against its resolved background, and every control against WCAG's target-size minimum.

- Semantic landmarks, a skip link, and a heading outline that runs `h1 → h2 → h3` with no gaps and
  exactly one `h1`
- All text ≥ 4.5:1 (large text ≥ 3:1) — verified programmatically, currently **zero** failures
- Services are a real ARIA disclosure; the mobile menu is a real dialog; `inert` keeps the closed
  menu out of the tab order
- Form labels are visible and stay visible, errors are wired through `aria-describedby` /
  `aria-invalid`, and focus moves to the first invalid field on submit
- Focus rings are never removed; SplitText runs with `aria: 'auto'` so split headlines still read as
  whole sentences
- **`prefers-reduced-motion` is a contract, not a downgrade**: smooth scrolling is not hijacked at
  all, pinning and parallax are dropped, and every section renders in its final readable state. The
  3D form stays — frozen, still pointer-reactive — because it carries meaning, not just movement.

---

## Trade-offs

**Front-end only.** There is no backend, and the form says so. It runs real validation and a genuine
pending state, then tells the visitor plainly that nothing was transmitted and gives them the
working mailto. Quietly swallowing an enquiry would have been worse than admitting the limitation.

**Placeholder case studies, labelled as such.** The brief permits placeholder projects. The trust
strip runs *industry names* rather than borrowed client logos — putting real companies' marks on a
speculative build would misrepresent them — and every figure is labelled illustrative in visible
copy, not just in an alt attribute.

**No post-processing.** A real bloom would add polish. It would also add render targets, extra
full-screen passes and a mobile-quality decision I did not want to make. The additive shell gets
most of the read for almost none of the cost.

**Three.js pinned to 0.182.** React Three Fiber currently constructs a `THREE.Clock`, which newer
Three releases deprecate with a console warning. Pinning one minor version back keeps the console
clean; it should be un-pinned once R3F moves to `THREE.Timer`.

**Client-rendered.** No SSR/SSG. For a single marketing page whose hero is a WebGL canvas, the
prerendered HTML would be mostly a shell anyway — so the effort went into the critical-path payload
instead. Metadata and structured data are static in `index.html` and fully crawlable.

**A `manualChunks` function rather than automatic chunking.** It buys nothing in bytes; it buys
cache stability, so upgrading Three cannot invalidate the React chunk.

---

## What I'd do next

1. **Real bloom and DOF**, gated to the high tier only, with a measured frame budget.
2. **A shared WebGL context across the page** — one canvas driving both the hero and the contact
   flourish, instead of two contexts.
3. **Case study detail views** — the cards currently invite a click that leads to the contact
   section. With more time each becomes a real page with a scroll-driven narrative.
4. **A form backend** — an edge function with spam protection and a transactional email, so the
   success state can be true rather than honest about being false.
5. **Field-measured performance.** The numbers here are synthetic. Real-user monitoring on INP and
   LCP across actual mid-range Android devices would likely re-order the priorities above.
6. **Device-orientation input on mobile** — the scene reacts to cursor and scroll, but gyroscope
   parallax would give touch users the same sense of volume, behind a permission prompt.
7. **A visual regression suite.** The screenshot harness used during this build was throwaway;
   wiring it into CI would keep the choreography from drifting.

---

## Project structure

```
src/
├── animations/     GSAP registration + the motion language (easings, durations, stagger)
├── components/
│   ├── contact/    Form and field primitives
│   ├── header/     Header, desktop nav link, mobile dialog
│   ├── motion/     Reveal · SplitHeading · Parallax
│   ├── preloader/  The opening beat
│   ├── services/   Service disclosure row
│   ├── three/      All WebGL — isolated from UI code
│   ├── ui/         Button · Wordmark · Accent · Marquee · CountUp · Cursor · GenerativeVisual
│   └── work/       Case study card
├── context/        Device capability + motion preference, resolved once
├── data/           All copy and content — sections stay presentational
├── hooks/          useExperience · useSmoothScroll · useMagnetic · useInViewOnce
├── lib/            Pointer store · device tiers · Lenis lifecycle
├── sections/       Hero · About · Manifesto · Services · Work · Process · Trust · Contact · Footer
└── styles/         tokens.css · base.css · utilities.css
```

---

Built by **Kushagra** for the Kurieta Full-Stack Developer practical assignment.
