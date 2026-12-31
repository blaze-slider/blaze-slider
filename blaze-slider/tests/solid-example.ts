import { createComponent, For } from 'solid-js'
import type { JSX } from '@solidjs/web'
import {
  useBlazeSlider,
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

function Controls() {
  const slider = useBlazeSlider()
  return [
    element('button', {
      class: 'blaze-prev',
      onClick: () => slider().prev(),
      children: 'Previous',
    }),
    element('div', {
      class: 'blaze-pagination',
      get children() {
        return For({
          get each() {
            return Array.from({ length: slider().pageCount }, (_, i) => i)
          },
          children: (page) =>
            element('button', {
              get class() {
                return page === slider().activePage ? 'active' : ''
              },
              onClick: () => slider().goTo(page),
              children: page + 1,
            }),
        })
      },
    }),
    element('button', {
      class: 'blaze-next next',
      onClick: () => slider().next(),
      children: 'Next',
    }),
  ] as JSX.Element
}

/** A slider the way JSX compiles it, with getters for what can change. */
export const Example = (
  props: Omit<BlazeSliderProps, 'slides'> & { slides: string[]; more?: boolean }
): JSX.Element =>
  createComponent(BlazeSlider, {
    get slides() {
      return props.slides.length
    },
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
        () => (props.more === false ? null : createComponent(Controls, {})),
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

export const Case = (props: { name: string }): JSX.Element =>
  createComponent(BlazeSlider, {
    slides: cases[props.name][1],
    get children() {
      const isFirst = props.name === 'the pagination first'
      return [
        isFirst && createComponent(Controls, {}),
        createComponent(BlazeTrack, {
          get children() {
            return cases[props.name][0]()
          },
        }),
        !isFirst && createComponent(Controls, {}),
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
