import { children, omit } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { layoutCss } from '../utils/firstRender.ts'
import { useSliderContext } from './context.ts'
import { element } from './element.ts'

/** The class of a part, together with the one from the page. */
const withClass = (name: string, props: { class?: JSX.ClassValue }) => ({
  get class() {
    return [name, props.class]
  },
})

/** Holds the slides. Every child is one. Goes inside `BlazeSlider`. */
export function BlazeTrack(
  props: JSX.HTMLAttributes<HTMLDivElement>
): JSX.Element {
  const context = useSliderContext('BlazeTrack')
  const slides = children(() => props.children)
  return element('div', {
    class: 'blaze-track-container',
    get children() {
      return [
        element('style', {
          get innerHTML() {
            return layoutCss(context.id, context.slides, context.config)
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
