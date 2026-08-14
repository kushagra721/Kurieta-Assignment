/** The five practice areas Kurieta leads with. */

export interface Service {
  id: string
  index: string
  title: string
  /** One-line positioning, shown in the collapsed state. */
  summary: string
  /** Expanded body — what the engagement actually looks like. */
  description: string
  capabilities: readonly string[]
  /** Drives the accent hue of the panel's generative visual. */
  hue: 'signal' | 'spark' | 'mixed'
}

export const SERVICES: readonly Service[] = [
  {
    id: 'brand-strategy',
    index: '01',
    title: 'Brand Strategy',
    summary: 'Positioning that makes the choice obvious.',
    description:
      'We find the sharpest true thing about your business and build the whole brand around it — territory, narrative, identity system and the language your team uses on a Tuesday afternoon. The output is not a deck. It is a decision-making tool.',
    capabilities: ['Positioning', 'Naming & narrative', 'Identity systems', 'Messaging architecture'],
    hue: 'spark',
  },
  {
    id: 'digital-marketing',
    index: '02',
    title: 'Digital Marketing',
    summary: 'Demand built on evidence, not impressions.',
    description:
      'Channel strategy, content and performance run as one loop. We instrument what matters, kill what does not compound, and reinvest into the routes that actually move pipeline — then hand you the dashboard that proves it.',
    capabilities: ['Performance media', 'Content & SEO', 'Lifecycle & CRM', 'Analytics & attribution'],
    hue: 'signal',
  },
  {
    id: 'web-development',
    index: '03',
    title: 'Web Development',
    summary: 'Interfaces engineered to feel inevitable.',
    description:
      'Design and engineering in the same room. Component systems, motion, accessibility and Core Web Vitals treated as one brief — because a site that stutters undoes everything the brand just promised.',
    capabilities: ['Design systems', 'Web platforms & commerce', 'WebGL & motion', 'Performance engineering'],
    hue: 'mixed',
  },
  {
    id: 'automation',
    index: '04',
    title: 'Automation',
    summary: 'Give the repetitive work back to the machines.',
    description:
      'We map the operational drag inside your business, then remove it with integrations, workflow automation and applied AI. Fewer handoffs, fewer spreadsheets, and hours returned to the people you hired to think.',
    capabilities: ['Workflow automation', 'Systems integration', 'Applied AI', 'Internal tooling'],
    hue: 'signal',
  },
  {
    id: 'business-consulting',
    index: '05',
    title: 'Business Consulting',
    summary: 'Clarity where the hard calls actually get made.',
    description:
      'Growth strategy, operating model and go-to-market — worked through with your leadership rather than delivered to it. We stay past the recommendation, because the value is in what survives contact with reality.',
    capabilities: ['Growth strategy', 'Operating model', 'Go-to-market', 'Commercial advisory'],
    hue: 'spark',
  },
]
