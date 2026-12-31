// What a slider looks like before its script runs. The server doesn't know the
// size of the screen, so everything that depends on it is in CSS.
import { baseCss } from '../css.ts'
import type { BlazeConfig, MediaConfig } from '../types.ts'
import { effectStyle, properties, slideEffects } from './effect-style.ts'
import { defaultConfig } from './config.ts'
import { type Condition, inMedia } from './media.ts'

interface Case {
  conditions: Condition[]
  slidesToShow: number
  plugins?: MediaConfig['plugins']
}

const isSame = (a: Case, b: Case) =>
  a.slidesToShow === b.slidesToShow && a.plugins === b.plugins

const maxCases = 64

// One set of layout rules for each combination of matching media queries.
function getCases(config: BlazeConfig = {}): Case[] {
  let cases: Case[] = [
    { conditions: [], slidesToShow: defaultConfig.slidesToShow },
  ]
  for (const [query, changes] of Object.entries(config)) {
    const changed = cases.map(({ conditions, slidesToShow, plugins }) => ({
      conditions,
      plugins: changes.plugins ?? plugins,
      slidesToShow: changes.slidesToShow ?? slidesToShow,
    }))
    if (query === 'all') {
      cases = changed
      continue
    }
    if (cases.every((current, i) => isSame(current, changed[i]))) continue

    // When this query decides everything, the ones before it don't matter.
    const [first] = changed
    const matching = changed.every((other) => isSame(other, first))
      ? [{ ...first, conditions: [] }]
      : changed
    if (cases.length + matching.length > maxCases) continue

    const when = (matches: boolean) => (current: Case) => ({
      ...current,
      conditions: [...current.conditions, [query, matches] as Condition],
    })
    cases = [...cases.map(when(false)), ...matching.map(when(true))]
  }

  return cases
}

const select = (id: string) => `.blaze-slider[data-blaze="${id}"]`

/** Nothing in a config can end the style element early. */
const escape = (css: string) => css.replace(/<\//g, '<\\/')

/** All the CSS of a slider, with the size of its slides for every media query. */
export function layoutCss(id: string, slides?: number, config?: BlazeConfig) {
  let css = baseCss
  for (const [media, { slidesToShow, slideGap }] of Object.entries(
    config ?? {}
  )) {
    let rules = ''
    if (slidesToShow !== undefined) rules += `--slides-to-show:${slidesToShow};`
    if (slideGap !== undefined) rules += `--slide-gap:${slideGap};`
    if (rules) css += `@media ${media}{${select(id)}{${rules}}}`
  }

  for (const { conditions, slidesToShow, plugins } of getCases(config)) {
    let rules = ''
    const visible = Math.min(slides ?? slidesToShow, slidesToShow)
    if (visible < slidesToShow && visible > 0) {
      rules += `${select(id)}{--slides-to-show:${visible};}`
    }
    const list = plugins && slideEffects(plugins)
    if (list?.length) {
      const center = (visible - 1) / 2
      const track = `${select(id)} .blaze-track:not([data-blaze-ready])`
      for (let i = 0; i < (slides ?? visible); i++) {
        const values = effectStyle(list, i - center, visible)
        let style = ''
        values.forEach((value, index) => {
          if (value) style += `${properties[index]}:${value};`
        })
        if (style) rules += `${track}>:nth-child(${i + 1}){${style}}`
      }
    }
    if (rules) css += inMedia(conditions, rules)
  }
  return escape(css)
}
