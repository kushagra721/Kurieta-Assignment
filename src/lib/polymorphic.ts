import type { ComponentType, ElementType, ReactNode, Ref } from 'react'

/**
 * The subset of props every polymorphic wrapper in this project passes down.
 *
 * `as` exists so wrappers like `<Reveal>` and `<SplitHeading>` never force a
 * `<div>` into a place that needs an `<h2>` or an `<li>` — keeping the
 * document outline correct is worth this small amount of type plumbing.
 */
export interface PolymorphicProps {
  ref?: Ref<HTMLElement>
  className?: string
  id?: string
  children?: ReactNode
}

/**
 * TypeScript resolves a bare `ElementType` in JSX to the *intersection* of
 * every possible element's props, which collapses to `never`. Narrowing to a
 * component accepting exactly the props we pass keeps the call sites type-safe
 * without disabling checking.
 */
export function asComponent(tag: ElementType): ComponentType<PolymorphicProps> {
  return tag as ComponentType<PolymorphicProps>
}
