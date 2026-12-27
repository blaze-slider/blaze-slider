import type { Snippet } from 'svelte'
import { render } from 'svelte/server'
import Children from './Children.svelte'
import type { SliderContext } from './context.ts'

export type CountSlides = (
  context: SliderContext,
  contexts: Map<unknown, unknown>,
  children?: Snippet
) => number | undefined

const attributes = `(?:[^"'>]|"[^"]*"|'[^']*')*`
const track = new RegExp(
  `<div${attributes}?\\sclass="[^"]*?\\bblaze-track(?![\\w-])`
)
const tags = new RegExp(
  [
    '<!--[^]*?-->',
    `<(script|style|textarea|title)\\b${attributes}>[^]*?</\\1>`,
    `<(/?)([a-z][^\\s/>]*)(${attributes})>`,
  ].join('|'),
  'gi'
)
const isVoid =
  /^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/i

/** How many elements the first track in the HTML has. */
export function countInHtml(html: string) {
  const start = html.search(track)
  if (start < 0) return
  let count = 0
  // 1 is in the track
  let depth = 0
  for (const [, raw, close, name, rest] of html.slice(start).matchAll(tags)) {
    if (close) {
      depth--
      if (depth === 0) return count
    } else if (raw || name) {
      if (depth === 1) count++
      if (name && !isVoid.test(name) && !rest.endsWith('/')) depth++
    }
  }
}

/**
 * In Svelte, the slides are a function that writes HTML, so there's nothing to
 * count before it has run. This runs it once more, before the real one.
 */
export const countSlides: CountSlides = (_, context, children) => {
  try {
    return countInHtml(
      render(Children, { props: { children }, context: context as never }).body
    )
  } catch {
    // Something in it uses `await`. When it's an error, the real one throws too.
  }
}
