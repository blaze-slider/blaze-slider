import { children, omit } from 'solid-js'
import { isServer, type JSX } from '@solidjs/web'
import { layoutCss, paginationHtml } from '../utils/firstRender.ts'
import { useAddedLater, useSliderContext } from './context.ts'
import { element } from './element.ts'

/** The class of a part, together with the one from the page. */
const withClass = (name: string, props: { class?: JSX.ClassValue }) => ({
  get class() {
    return [name, props.class]
  },
})

/** Text and nothing at all aren't slides. */
const isSlide = (child: unknown) =>
  isServer
    ? typeof child === 'object' && child !== null
    : child instanceof Element

/** Holds the slides. Every child is one. Goes inside `BlazeSlider`. */
export function BlazeTrack(
  props: JSX.HTMLAttributes<HTMLDivElement>
): JSX.Element {
  const context = useSliderContext('BlazeTrack')
  const slides = children(() => props.children)
  const count = () => slides.toArray().filter(isSlide).length
  context.countSlides = count

  return element('div', {
    class: 'blaze-track-container',
    get children() {
      return [
        element('style', {
          get innerHTML() {
            return layoutCss(context.id, count(), context.config)
          },
        }),
        element(
          'div',
          omit(props, 'class', 'children'),
          withClass('blaze-track', props),
          {
            get children() {
              return slides()
            },
          }
        ),
      ]
    },
  })
}

/** A button to the previous page. Goes anywhere inside `BlazeSlider`. */
export function BlazePrev(
  props: JSX.ButtonHTMLAttributes<HTMLButtonElement>
): JSX.Element {
  useAddedLater('BlazePrev')
  return element(
    'button',
    { type: 'button', 'aria-label': 'Previous slide' },
    props,
    withClass('blaze-prev', props)
  )
}

/** A button to the next page. Goes anywhere inside `BlazeSlider`. */
export function BlazeNext(
  props: JSX.ButtonHTMLAttributes<HTMLButtonElement>
): JSX.Element {
  useAddedLater('BlazeNext')
  return element(
    'button',
    { type: 'button', 'aria-label': 'Next slide' },
    props,
    withClass('blaze-next', props)
  )
}

export interface BlazePaginationProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'children'
> {
  /** How many slides there are. The server makes the buttons from it. */
  slides: number
}

/**
 * Gets a button for every page. The current one has the class `active`. Goes
 * anywhere inside `BlazeSlider`.
 */
export function BlazePagination(props: BlazePaginationProps): JSX.Element {
  const context = useSliderContext('BlazePagination')
  useAddedLater('BlazePagination')
  // Only for the first render. After that the slider makes the buttons.
  // Without types it can be missing, and then the count of the track is used.
  let firstHtml: string | undefined
  return element(
    'div',
    omit(props, 'slides', 'class'),
    withClass('blaze-pagination', props),
    {
      get innerHTML() {
        return (firstHtml ??= paginationHtml(
          context.id,
          props.slides ?? context.countSlides?.(),
          context.config
        ))
      },
    }
  )
}
