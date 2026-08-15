interface WordmarkProps {
  className?: string
  /** Renders the trailing full stop. Dropped in very tight spaces. */
  withStop?: boolean
}

/**
 * The Kurieta wordmark, set in live text rather than an image.
 *
 * The identity's defining detail is the two-tone sphere sitting where the
 * tittle of the "i" would be — Electric Blue meeting Crimson, the two halves
 * of the company. Reproduced here with a dotless "ı" (U+0131) plus an
 * absolutely positioned sphere, so the mark stays selectable, scales with the
 * type, needs no asset request, and reads as "kurieta" to a screen reader.
 */
export function Wordmark({ className = '', withStop = true }: WordmarkProps) {
  return (
    <span
      className={`inline-flex items-baseline font-display font-semibold tracking-[-0.045em] lowercase leading-none ${className}`}
    >
      <span aria-hidden="true">kur</span>
      {/* `leading-none` is pinned here rather than inherited: the sphere is
          positioned in em units against this span's box, so a caller setting a
          tighter line-height must not be allowed to move it off the stem.
          The horizontal nudge compensates for the wordmark's negative
          tracking, which narrows the glyph's advance and pulls a centred
          child to the left of the stem it is meant to sit on. */}
      <span aria-hidden="true" className="relative inline-block leading-none">
        ı
        <span
          className="absolute left-[calc(50%+0.023em)] top-[0.055em] block h-[0.185em] w-[0.185em] -translate-x-1/2 rounded-full"
          style={{
            background:
              'linear-gradient(96deg, var(--color-signal-500) 0 47%, var(--color-spark-500) 53% 100%)',
          }}
        />
      </span>
      <span aria-hidden="true">eta</span>
      {/* Drawn rather than typed. Archivo's full stop is a square, and at
          display sizes that reads as a block sitting next to the mark; the
          identity's stop is round. `items-baseline` on the wrapper lands an
          empty inline-block on the baseline, which is exactly where it goes. */}
      {withStop && (
        <span
          aria-hidden="true"
          className="ml-[0.055em] inline-block size-[0.135em] rounded-full bg-spark-500"
        />
      )}
      <span className="sr-only">Kurieta</span>
    </span>
  )
}
