import type { BlazeConfig } from '../types.ts'

/**
 * The layout from a config as CSS. It's in the page before any script runs, so
 * nothing moves when the slider starts.
 */
export function layoutCss(selector: string, config: BlazeConfig) {
  let css = ''
  for (const [media, { slidesToShow, slideGap }] of Object.entries(config)) {
    let rules = ''
    if (slidesToShow !== undefined) rules += `--slides-to-show:${slidesToShow};`
    if (slideGap !== undefined) rules += `--slide-gap:${slideGap};`
    if (rules) css += `@media ${media}{${selector}{${rules}}}`
  }
  // Nothing in a config can end the style element early.
  return css.replace(/<\//g, '<\\/')
}
