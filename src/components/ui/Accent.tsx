import type { ReactNode } from 'react'

interface AccentProps {
  children: ReactNode
  /** Punctuation that must never be orphaned onto its own line. */
  trailing?: string
}

/**
 * The editorial accent: one italic serif word inside a grotesk headline.
 *
 * The wrapper exists for the punctuation. Left as a bare character after the
 * span, a full stop happily wraps onto a line of its own at narrow widths —
 * which at display sizes reads as a full-width square of nothing. Holding the
 * word and its punctuation in one `nowrap` box prevents that, while keeping
 * the stop itself upright in the grotesk rather than dragging it into the
 * italic.
 */
export function Accent({ children, trailing }: AccentProps) {
  return (
    <span className="whitespace-nowrap">
      <span className="accent">{children}</span>
      {trailing}
    </span>
  )
}
