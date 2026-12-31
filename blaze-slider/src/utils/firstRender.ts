// What a slider looks like before its script runs. The server doesn't know the
// size of the screen, so everything that depends on it is in CSS.
import { countPages } from '../automata/calculatePages.ts'
import { PLACEHOLDER } from '../constants.ts'
import { baseCss } from '../css.ts'
import type { AutomataConfig, BlazeConfig, MediaConfig } from '../types.ts'
import { effectStyle, properties, slideEffects } from './effect-style.ts'
import { defaultConfig } from './config.ts'
import { type Condition, inMedia } from './media.ts'

interface Case {
  conditions: Condition[]
  options: AutomataConfig
  plugins?: MediaConfig['plugins']
}

const merge = (
  base: AutomataConfig,
  options: Partial<MediaConfig>
): AutomataConfig => ({
  slidesToShow: options.slidesToShow ?? base.slidesToShow,
  slidesToScroll: options.slidesToScroll ?? base.slidesToScroll,
  loop: options.loop ?? base.loop,
})

const isSame = (a: Case, b: Case) =>
  a.options.loop === b.options.loop &&
  a.options.slidesToShow === b.options.slidesToShow &&
  a.options.slidesToScroll === b.options.slidesToScroll &&
  a.plugins === b.plugins

const maxCases = 64

/**
 * The number of slides and pages for every combination of media queries that
 * makes a difference. There's always exactly one that has its conditions met.
 */
function getCases(
  config: BlazeConfig = {},
  mode: 'layout' | 'pagination'
): Case[] {
  const includeEffects = mode === 'layout'
  let cases: Case[] = [{ conditions: [], options: merge(defaultConfig, {}) }]
  for (const [query, changes] of Object.entries(config)) {
    const changed = cases.map(({ conditions, options, plugins }) => ({
      conditions,
      plugins: includeEffects ? (changes.plugins ?? plugins) : undefined,
      options: merge(
        options,
        includeEffects ? { slidesToShow: changes.slidesToShow } : changes
      ),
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

  for (const { conditions, options, plugins } of getCases(config, 'layout')) {
    const { slidesToShow } = options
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

/**
 * A button for each page. It has as many as the media query with the most, and
 * a style element that hides the ones that are too many for the others.
 */
export function paginationHtml(
  id: string,
  slides?: number,
  config?: BlazeConfig
) {
  const cases = slides
    ? getCases(config, 'pagination').map(({ conditions, options }) => ({
        conditions,
        pages: countPages(slides, options),
      }))
    : []
  const most = Math.max(0, ...cases.map(({ pages }) => pages))

  let html = ''
  for (let page = 1; page <= most; page++) {
    const active = page === 1 ? ' class="active"' : ''
    html += `<button type="button" aria-label="${page} of ${most}"${active} ${PLACEHOLDER}>${page}</button>`
  }

  const button = `${select(id)} [${PLACEHOLDER}]`
  const css = cases
    .filter(({ pages }) => pages < most)
    .map(({ conditions, pages }) =>
      inMedia(
        conditions,
        `${button}:nth-child(n+${pages + 1}){display:none!important}`
      )
    )
    .join('')
  return css ? `${html}<style ${PLACEHOLDER}>${escape(css)}</style>` : html
}
