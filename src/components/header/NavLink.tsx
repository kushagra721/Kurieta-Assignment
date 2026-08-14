import type { NavItem } from '../../data/site'

interface NavLinkProps {
  item: NavItem
  onNavigate: (href: string) => void
}

/**
 * Desktop navigation link.
 *
 * Hover swaps the label for a duplicate sliding up from below — a single
 * clipped stack, done in CSS transforms. The duplicate is `aria-hidden`, so
 * the accessible name stays a plain single word.
 */
export function NavLink({ item, onNavigate }: NavLinkProps) {
  return (
    <a
      href={item.href}
      onClick={(event) => {
        event.preventDefault()
        onNavigate(item.href)
      }}
      className="group relative block overflow-hidden rounded-full px-4 py-2 text-[0.9375rem] font-medium text-ink-200 transition-colors duration-200 hover:text-paper"
    >
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-out-expo group-hover:-translate-y-full">
          {item.label}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 block translate-y-full text-paper transition-transform duration-500 ease-out-expo group-hover:translate-y-0"
        >
          {item.label}
        </span>
      </span>
    </a>
  )
}
