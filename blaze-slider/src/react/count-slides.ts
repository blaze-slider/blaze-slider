import {
  Children,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react'

const flatten = (children: ReactNode): ReactElement[] =>
  Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return []
    return child.type === Fragment ? flatten(child.props.children) : [child]
  })

export const isPromise = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | null)?.then === 'function'

/**
 * How many slides are in a track, as far as that's known before they render.
 * Several components are most likely a slide each. A single one can also be the
 * whole list, so then it's not known.
 *
 * Throws a promise, to suspend, when a server component isn't done yet.
 */
export function countSlides(children: ReactNode) {
  let slides
  try {
    slides = flatten(children)
  } catch (error) {
    if (isPromise(error)) throw error
    // React 18 can render a server component that was sent later, but not list it
    return
  }
  if (slides.length === 1 && typeof slides[0].type !== 'string') return
  return slides.length
}
