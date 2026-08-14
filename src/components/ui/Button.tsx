import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useMagnetic } from '../../hooks/useMagnetic'
import { useExperience } from '../../hooks/useExperience'

type Variant = 'primary' | 'outline' | 'ghost'

interface BaseProps {
  children: ReactNode
  variant?: Variant
  className?: string
  /** Shows the diagonal arrow that slides on hover. */
  withArrow?: boolean
  magnetic?: boolean
}

interface ButtonAsButton extends BaseProps {
  as?: 'button'
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
  href?: never
}

interface ButtonAsLink extends BaseProps {
  as: 'a'
  href: string
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void
  type?: never
  disabled?: never
}

type ButtonProps = ButtonAsButton | ButtonAsLink

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-paper text-ink-950 hover:bg-white [--sheen:var(--color-signal-500)] disabled:bg-ink-700 disabled:text-ink-300',
  outline: 'border border-ink-600 text-paper hover:border-ink-400 hover:bg-ink-850',
  ghost: 'text-paper hover:text-signal-300',
}

/**
 * The single call-to-action primitive.
 *
 * Magnetism is a desktop-only affordance: it needs a fine pointer to make any
 * sense, so it is gated on the device profile rather than a breakpoint. The
 * arrow's hover transition is CSS, not JavaScript — there is no reason to pay
 * for a tween on a 180ms micro-interaction.
 */
export function Button(props: ButtonProps) {
  const { children, variant = 'primary', className = '', withArrow = false, magnetic = true } = props
  const { hasFinePointer, allowMotion } = useExperience()

  const ref = useMagnetic<HTMLElement>({
    enabled: magnetic && hasFinePointer && allowMotion,
    strength: 0.24,
  })

  const classes = [
    'group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full',
    'px-7 py-3.5 text-sm font-semibold tracking-[0.02em]',
    'transition-colors duration-200 ease-out-quint',
    'disabled:cursor-not-allowed disabled:opacity-70',
    VARIANTS[variant],
    className,
  ].join(' ')

  const content = (
    <>
      <span data-magnetic-label className="relative z-10 inline-flex items-center gap-2.5">
        {children}
        {withArrow && (
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 transition-transform duration-400 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        )}
      </span>
    </>
  )

  if (props.as === 'a') {
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={props.href}
        onClick={props.onClick}
        className={classes}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={props.type ?? 'button'}
      onClick={props.onClick}
      disabled={props.disabled}
      className={classes}
    >
      {content}
    </button>
  )
}
