// What a slider looks like before its script runs. The server doesn't know the
// size of the screen, so everything that depends on it is in CSS.
import { countPages } from '../automata/calculatePages.ts'
import { PLACEHOLDER } from '../constants.ts'
import type { BlazeConfig, MediaConfig } from '../types.ts'
import { defaultConfig } from '../utils/config.ts'
import { type Condition, inMedia } from './media.ts'

interface Case {
  conditions: Condition[]
  slidesToShow: number
  pages: number
}

type Options = Pick<
  MediaConfig,
  'slidesToShow' | 'slidesToScroll' | 'loop' | 'enablePagination'
>

const merge = (base: Options, options: Partial<MediaConfig>): Options => ({
  slidesToShow: options.slidesToShow ?? base.slidesToShow,
  slidesToScroll: options.slidesToScroll ?? base.slidesToScroll,
  loop: options.loop ?? base.loop,
  enablePagination: options.enablePagination ?? base.enablePagination,
})

const isSame = (a: { options: Options }, b: { options: Options }) =>
  JSON.stringify(a.options) === JSON.stringify(b.options)

const maxCases = 64

/**
 * The number of slides and pages for every combination of media queries that
 * makes a difference. There's always exactly one that has its conditions met.
 */
function getCases(slides: number, config: BlazeConfig = {}): Case[] {
  let cases = [
    { conditions: [] as Condition[], options: merge(defaultConfig, {}) },
  ]
  for (const [query, changes] of Object.entries(config)) {
    const changed = cases.map(({ conditions, options }) => ({
      conditions,
      options: merge(options, changes),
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

    const when = (matches: boolean) => (current: typeof first) => ({
      ...current,
      conditions: [...current.conditions, [query, matches] as Condition],
    })
    cases = [...cases.map(when(false)), ...matching.map(when(true))]
  }

  return cases.map(({ conditions, options }) => ({
    conditions,
    slidesToShow: options.slidesToShow,
    pages: options.enablePagination
      ? countPages(slides, { ...defaultConfig, ...options })
      : 0,
  }))
}

const select = (id: string) => `.blaze-slider[data-blaze="${id}"]`

/** Nothing in a config can end the style element early. */
const escape = (css: string) => css.replace(/<\//g, '<\\/')

/** The size of the slides, for every media query. */
export function layoutCss(id: string, slides?: number, config?: BlazeConfig) {
  let css = ''
  for (const [media, { slidesToShow, slideGap }] of Object.entries(
    config ?? {}
  )) {
    let rules = ''
    if (slidesToShow !== undefined) rules += `--slides-to-show:${slidesToShow};`
    if (slideGap !== undefined) rules += `--slide-gap:${slideGap};`
    if (rules) css += `@media ${media}{${select(id)}{${rules}}}`
  }

  // The slider never makes room for more slides than there are.
  const cases = slides ? getCases(slides, config) : []
  for (const { conditions, slidesToShow } of cases) {
    if (slidesToShow <= slides!) continue
    css += inMedia(conditions, `${select(id)}{--slides-to-show:${slides};}`)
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
  const cases = slides ? getCases(slides, config) : []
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
