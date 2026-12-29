import { type Component, createComponent, For } from 'solid-js'
import type { JSX } from '@solidjs/web'
import {
  BlazeNext,
  BlazePagination,
  BlazePrev,
  BlazeSlider,
  BlazeTrack,
  type BlazeConfig,
  type BlazeSliderProps,
} from '../src/solid/index.ts'
import { element } from '../src/solid/element.ts'

export const slide = (text: string) => element('div', { children: text })

const Slides = (props: { each: string[] }) =>
  For({
    get each() {
      return props.each
    },
    children: slide,
  })

/** A slider the way JSX compiles it, with getters for what can change. */
export const Example = (
  props: BlazeSliderProps & { slides: string[]; more?: boolean }
): JSX.Element =>
  createComponent(BlazeSlider, {
    get config() {
      return props.config
    },
    get class() {
      return props.class
    },
    onSlide: (...args) => props.onSlide?.(...args),
    ref: (slider) => typeof props.ref === 'function' && props.ref(slider),
    get children() {
      return [
        createComponent(BlazeTrack, {
          class: 'track',
          get children() {
            return createComponent(Slides, {
              get each() {
                return props.slides
              },
            })
          },
        }),
        createComponent(BlazePrev, {}),
        () =>
          props.more === false
            ? null
            : [
                createComponent(BlazePagination, {
                  get slides() {
                    return props.slides.length
                  },
                }),
                createComponent(BlazeNext, { class: 'next', children: 'Next' }),
              ],
      ] as JSX.Element
    },
  })

const Several = () => ['a', 'b', 'c'].map(slide) as JSX.Element

/** Different ways to write slides, and how many there are. */
export const cases: Record<string, [() => JSX.Element, number]> = {
  'an array': [() => ['a', 'b'].map(slide), 2],
  'nothing and text': [() => [null, false, 'text', slide('a'), slide('b')], 2],
  'a component with several': [() => createComponent(Several, {}), 3],
  functions: [() => [() => slide('a'), [() => [slide('b')]]] as never, 2],
  'the pagination first': [() => createComponent(Several, {}), 3],
}

/** Without types, the number of slides can be missing. */
const Uncounted = BlazePagination as Component<{ slides?: number }>

export const Case = (props: { name: string }): JSX.Element =>
  createComponent(BlazeSlider, {
    get children() {
      const isFirst = props.name === 'the pagination first'
      return [
        isFirst && createComponent(BlazePagination, { slides: 3 }),
        createComponent(BlazeTrack, {
          get children() {
            return cases[props.name][0]()
          },
        }),
        !isFirst && createComponent(Uncounted, {}),
      ]
    },
  })

export const configs: BlazeConfig[] = [true, false].flatMap((loop) =>
  [1, 2, 3].flatMap((slidesToShow) =>
    [1, 2, 3].map((slidesToScroll) => ({
      all: { loop, slidesToShow, slidesToScroll },
    }))
  )
)
export const responsive: BlazeConfig = {
  all: { slidesToShow: 3, slideGap: '10px' },
  '(max-width: 500px)': { slidesToShow: 1 },
}
