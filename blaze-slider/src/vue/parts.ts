import {
  type ButtonHTMLAttributes,
  type DefineComponent,
  defineComponent,
  h,
  type HTMLAttributes,
  mergeProps,
} from 'vue'
import { layoutCss, paginationHtml } from '../utils/firstRender.ts'
import { useAddedLater, useSliderContext } from './context.ts'
import { countSlides } from './count-slides.ts'

/** Holds the slides. Every child is one. Goes inside `BlazeSlider`. */
export const BlazeTrack: DefineComponent<HTMLAttributes> = defineComponent({
  name: 'BlazeTrack',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { id, props, slides } = useSliderContext('BlazeTrack')
    return () => {
      const children = slots.default?.()
      slides.count = countSlides(children)
      const css = layoutCss(id, slides.count, props.config)
      return h('div', { class: 'blaze-track-container' }, [
        css ? h('style', { innerHTML: css }) : null,
        h('div', mergeProps({ class: 'blaze-track' }, attrs), children),
      ])
    }
  },
})

const button = (
  name: string,
  className: string,
  label: string
): DefineComponent<ButtonHTMLAttributes> =>
  defineComponent({
    name,
    setup(_, { slots }) {
      useAddedLater(name)
      return () =>
        h(
          'button',
          { type: 'button', 'aria-label': label, class: className },
          slots.default?.()
        )
    },
  })

/** A button to the previous page. Goes anywhere inside `BlazeSlider`. */
export const BlazePrev = button('BlazePrev', 'blaze-prev', 'Previous slide')

/** A button to the next page. Goes anywhere inside `BlazeSlider`. */
export const BlazeNext = button('BlazeNext', 'blaze-next', 'Next slide')

export interface BlazePaginationProps extends HTMLAttributes {
  /**
   * How many slides there are. Only needed to have the buttons in the HTML from
   * the server when this comes before `BlazeTrack`, or when the slides are all
   * in one component of your own.
   */
  slides?: number
}

/**
 * Gets a button for every page. The current one has the class `active`. Goes
 * anywhere inside `BlazeSlider`.
 */
export const BlazePagination: DefineComponent<BlazePaginationProps> =
  defineComponent({
    name: 'BlazePagination',
    props: { slides: Number },
    setup(props) {
      const context = useSliderContext('BlazePagination')
      useAddedLater('BlazePagination')
      // Only for the first render. After that the slider makes the buttons, and
      // because they came in as HTML, Vue doesn't mind.
      const innerHTML = paginationHtml(
        context.id,
        props.slides ?? context.slides.count,
        context.props.config
      )
      return () => h('div', { class: 'blaze-pagination', innerHTML })
    },
  })
