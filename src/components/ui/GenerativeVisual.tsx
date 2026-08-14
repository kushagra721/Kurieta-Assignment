import { useMemo } from 'react'

type Palette = 'signal' | 'spark' | 'dual' | 'ice' | 'mixed'

interface GenerativeVisualProps {
  /** Any integer. The same seed always produces the same artwork. */
  seed: number
  palette?: Palette
  className?: string
}

const PALETTES: Record<Palette, [string, string]> = {
  signal: ['#3d5cff', '#1a2fbf'],
  spark: ['#ff2d62', '#e00a45'],
  dual: ['#3d5cff', '#ff2d62'],
  ice: ['#6b84ff', '#b4bdda'],
  mixed: ['#8fa1ff', '#ff6489'],
}

/** Mulberry32 — small, fast, and deterministic for a given seed. */
function createRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Procedural cover artwork.
 *
 * Every case study and service panel needs a distinct visual, and stock
 * imagery would have undone the brand in a single scroll. These are generated
 * instead: layered field gradients plus a seeded contour system, drawn as
 * inline SVG. The result is unique per project, costs zero network requests
 * and zero decode time, stays crisp at any size, and cannot drift off-palette
 * because it only ever draws from the brand ramp.
 */
export function GenerativeVisual({ seed, palette = 'signal', className = '' }: GenerativeVisualProps) {
  const [primary, secondary] = PALETTES[palette]

  const artwork = useMemo(() => {
    const random = createRandom(seed)

    const contours = Array.from({ length: 13 }, (_, index) => ({
      key: index,
      cx: 30 + random() * 40,
      cy: 30 + random() * 40,
      rx: 8 + index * 4.2 + random() * 6,
      ry: 6 + index * 3.4 + random() * 5,
      rotate: random() * 180,
      opacity: 0.05 + (1 - index / 13) * 0.3,
    }))

    const ticks = Array.from({ length: 9 }, (_, index) => ({
      key: index,
      x: 6 + index * 11 + random() * 4,
      length: 3 + random() * 14,
    }))

    return {
      contours,
      ticks,
      fieldA: { cx: 20 + random() * 30, cy: 20 + random() * 30 },
      fieldB: { cx: 55 + random() * 35, cy: 55 + random() * 35 },
    }
  }, [seed])

  const gradientId = `field-${seed}`
  const accentId = `accent-${seed}`

  return (
    <div className={`relative overflow-hidden bg-ink-900 ${className}`}>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={gradientId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={primary} stopOpacity="0.85" />
            <stop offset="100%" stopColor={primary} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={accentId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={secondary} stopOpacity="0.6" />
            <stop offset="100%" stopColor={secondary} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="100" height="100" fill="#080b18" />
        <circle cx={artwork.fieldA.cx} cy={artwork.fieldA.cy} r="46" fill={`url(#${gradientId})`} />
        <circle cx={artwork.fieldB.cx} cy={artwork.fieldB.cy} r="38" fill={`url(#${accentId})`} />

        {/* Contour system: the "topography" of the problem being mapped. */}
        <g fill="none" stroke="#dfe4f2" strokeWidth="0.25">
          {artwork.contours.map((contour) => (
            <ellipse
              key={contour.key}
              cx={contour.cx}
              cy={contour.cy}
              rx={contour.rx}
              ry={contour.ry}
              opacity={contour.opacity}
              transform={`rotate(${contour.rotate} ${contour.cx} ${contour.cy})`}
            />
          ))}
        </g>

        {/* Measurement ticks along the base — the "results" half of the story. */}
        <g stroke="#dfe4f2" strokeWidth="0.4" opacity="0.35">
          {artwork.ticks.map((tick) => (
            <line key={tick.key} x1={tick.x} y1="94" x2={tick.x} y2={94 - tick.length} />
          ))}
        </g>
      </svg>

      {/* Keeps the artwork sitting behind the type rather than competing. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/25 to-transparent"
      />
    </div>
  )
}
