/**
 * Case studies.
 *
 * These are illustrative concepts built for the assignment, not client work —
 * the brief explicitly allows placeholder projects. Every figure below is
 * labelled as illustrative in the UI so nothing reads as a real-world claim.
 */

export interface CaseStudy {
  id: string
  index: string
  client: string
  title: string
  discipline: string
  year: string
  summary: string
  /** Illustrative outcome shown on the expanded card. */
  outcome: { value: string; label: string }
  services: readonly string[]
  /** Deterministic seed for the generative cover artwork. */
  seed: number
  palette: 'signal' | 'spark' | 'dual' | 'ice'
}

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    id: 'meridian',
    index: '01',
    client: 'Meridian Capital',
    title: 'Rebuilding trust into a category',
    discipline: 'Brand Transformation',
    year: '2025',
    summary:
      'A thirty-year-old advisory firm sounded like every other advisory firm. We rebuilt the positioning around what its founders actually did differently, then rebuilt everything the market touches to match.',
    outcome: { value: '2.4×', label: 'inbound qualified enquiries' },
    services: ['Brand Strategy', 'Identity System', 'Web Development'],
    seed: 17,
    palette: 'signal',
  },
  {
    id: 'atlas',
    index: '02',
    client: 'Atlas Studio',
    title: 'A portfolio that behaves like a product',
    discipline: 'Digital Experience',
    year: '2025',
    summary:
      'An architecture practice with extraordinary work and a website that flattened it. We rebuilt the archive as a spatial, WebGL-led experience that keeps every project one gesture away.',
    outcome: { value: '3m 40s', label: 'average session duration' },
    services: ['Web Development', 'WebGL & Motion', 'Design System'],
    seed: 43,
    palette: 'dual',
  },
  {
    id: 'northwind',
    index: '03',
    client: 'Northwind Logistics',
    title: 'Nine hundred hours, handed back',
    discipline: 'AI Automation',
    year: '2024',
    summary:
      'Operations ran on four systems and a heroic spreadsheet. We mapped the drag, integrated the stack and put applied AI on the repetitive judgement calls — without replacing the people making the hard ones.',
    outcome: { value: '900+ hrs', label: 'manual work removed annually' },
    services: ['Automation', 'Systems Integration', 'Business Consulting'],
    seed: 71,
    palette: 'ice',
  },
  {
    id: 'ember',
    index: '04',
    client: 'Ember & Oak',
    title: 'From marketplace tenant to brand',
    discipline: 'E-commerce Growth',
    year: '2024',
    summary:
      'A homeware maker growing on someone else’s platform. We built the direct channel, the acquisition engine and the retention loop — so growth stopped being rented.',
    outcome: { value: '+61%', label: 'direct revenue share' },
    services: ['Digital Marketing', 'E-commerce', 'Lifecycle & CRM'],
    seed: 29,
    palette: 'spark',
  },
  {
    id: 'lumen',
    index: '05',
    client: 'Lumen Health',
    title: 'One platform, six fragmented tools',
    discipline: 'Technology Platform',
    year: '2023',
    summary:
      'A clinical network held together by six disconnected tools. We consolidated it into a single accessible platform their teams could actually adopt — and their auditors could actually pass.',
    outcome: { value: 'WCAG 2.2 AA', label: 'across the platform' },
    services: ['Business Consulting', 'Web Development', 'Design System'],
    seed: 55,
    palette: 'signal',
  },
]
