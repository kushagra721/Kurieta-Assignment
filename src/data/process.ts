/** How Kurieta works as an extension of a client's team. */

export interface ProcessStep {
  index: string
  title: string
  description: string
  /** Signals what the client actually receives at this stage. */
  artefact: string
}

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    index: '01',
    title: 'Discover',
    description:
      'We sit inside the business before we say anything about it. Stakeholders, customers, numbers, and the things everyone knows but nobody has written down.',
    artefact: 'Findings & opportunity map',
  },
  {
    index: '02',
    title: 'Strategize',
    description:
      'One sharp position, agreed in the room with the people who have to live with it. Ambition translated into decisions your team can act on without us.',
    artefact: 'Strategy & roadmap',
  },
  {
    index: '03',
    title: 'Create',
    description:
      'Identity, narrative and interface designed as a single system — so the brand holds together whether it appears on a billboard or a button.',
    artefact: 'Identity & design system',
  },
  {
    index: '04',
    title: 'Build',
    description:
      'Engineering with the same care as the design. Accessible, fast, documented, and handed over in a state your own developers are happy to inherit.',
    artefact: 'Production build & handover',
  },
  {
    index: '05',
    title: 'Grow',
    description:
      'We stay. Measure what moved, cut what did not compound, and keep reinvesting into the routes that do — as part of your team, not a retainer line item.',
    artefact: 'Measurement & iteration',
  },
]

export interface Stat {
  value: number
  suffix: string
  label: string
}

/**
 * Conceptual figures for this assignment build — presented in the UI with an
 * explicit "illustrative" note so they never read as verified claims.
 */
export const STATS: readonly Stat[] = [
  { value: 120, suffix: '+', label: 'Projects delivered' },
  { value: 18, suffix: '', label: 'Industries served' },
  { value: 12, suffix: 'yrs', label: 'Combined practice' },
  { value: 96, suffix: '%', label: 'Client continuation' },
]

/** Industry sectors, used in the trust marquee in place of borrowed logos. */
export const SECTORS: readonly string[] = [
  'Financial Services',
  'Healthcare',
  'Retail & Commerce',
  'Property',
  'Logistics',
  'Professional Services',
  'Hospitality',
  'Technology',
  'Education',
  'Manufacturing',
]
