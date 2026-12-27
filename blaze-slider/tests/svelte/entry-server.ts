import { render } from 'svelte/server'
import type { BlazeConfig } from '../../src/types.ts'
import Case, { cases } from './Case.svelte'
import Example, { createState } from './Example.svelte'
import Waiting from './Waiting.svelte'

const configs: BlazeConfig[] = [true, false].flatMap((loop) =>
  [1, 2, 3].flatMap((slidesToShow) =>
    [1, 2, 3].map((slidesToScroll) => ({
      all: { loop, slidesToShow, slidesToScroll },
    }))
  )
)

const example = (config: BlazeConfig, slides: string) =>
  render(Example, { props: { state: createState(config, slides) } }).body

export const served = async () => ({
  responsive: example(
    {
      all: { slidesToShow: 3, slideGap: '10px' },
      '(max-width: 500px)': { slidesToShow: 1 },
    },
    'abcdef'
  ),
  noLoop: example({ all: { loop: false } }, 'abc'),
  configs: ['', 'a', 'ab', 'abcd', 'abcdefg'].flatMap((slides) =>
    configs.map((config) => ({ slides, config, html: example(config, slides) }))
  ),
  cases: Object.entries(cases).map(([name, count]) => ({
    name,
    count,
    html: render(Case, { props: { name } }).body,
  })),
  waiting: (await render(Waiting)).body,
  waitingWithCount: (await render(Waiting, { props: { slides: 2 } })).body,
})

export type Served = Awaited<ReturnType<typeof served>>
