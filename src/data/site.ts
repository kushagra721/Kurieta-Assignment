/**
 * Site-level constants: identity, navigation and contact details.
 * Content lives in `src/data` so sections stay presentational.
 */

export const SITE = {
  name: 'Kurieta',
  wordmark: 'kurieta',
  tagline: 'Strategy. Creativity. Technology.',
  email: 'info@kurieta.com',
  newBusinessEmail: 'hello@kurieta.com',
  domain: 'kurieta.com',
  url: 'https://kurieta.com',
} as const

export interface NavItem {
  label: string
  href: string
  /** Two-digit index rendered in the mobile menu. */
  index: string
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'About', href: '#about', index: '01' },
  { label: 'Services', href: '#services', index: '02' },
  { label: 'Work', href: '#work', index: '03' },
  { label: 'Process', href: '#process', index: '04' },
  { label: 'Contact', href: '#contact', index: '05' },
]

export interface SocialLink {
  label: string
  href: string
}

/**
 * Placeholder destinations for the assignment build — every link resolves to
 * the live company site rather than a dead `#`.
 */
export const SOCIAL_LINKS: readonly SocialLink[] = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/kurieta' },
  { label: 'Instagram', href: 'https://www.instagram.com/kurieta' },
  { label: 'X', href: 'https://x.com/kurieta' },
  { label: 'Dribbble', href: 'https://dribbble.com/kurieta' },
]
