import {
  type DefineComponent,
  defineComponent,
  h,
  type HTMLAttributes,
  mergeProps,
} from 'vue'
import { layoutCss } from '../utils/firstRender.ts'
import { useSliderContext } from './context.ts'

/** Holds the slides. Every child is one. Goes inside `BlazeSlider`. */
export const BlazeTrack: DefineComponent<HTMLAttributes> = defineComponent({
  name: 'BlazeTrack',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { id, props } = useSliderContext('BlazeTrack')
    return () => {
      const children = slots.default?.()
      const css = layoutCss(id, props.slides, props.config)
      return h('div', { class: 'blaze-track-container' }, [
        h('style', { innerHTML: css }),
        h('div', mergeProps({ class: 'blaze-track' }, attrs), children),
      ])
    }
  },
})
