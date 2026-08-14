interface SectionLabelProps {
  index: string
  children: string
  className?: string
}

/**
 * The recurring section marker: index, label, and a rule that runs out to the
 * edge. Repeating one masthead device across every section is what makes six
 * very different layouts read as one document.
 */
export function SectionLabel({ index, children, className = '' }: SectionLabelProps) {
  return (
    <div className={`eyebrow ${className}`}>
      <span className="type-meta tabular text-spark-500">{index}</span>
      <span className="type-meta">{children}</span>
    </div>
  )
}
