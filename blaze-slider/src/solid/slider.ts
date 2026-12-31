import {
  createComponent,
  createEffect,
  createMemo,
  createRenderEffect,
  createUniqueId,
  omit,
  untrack,
} from 'solid-js'
import { isServer, type JSX } from '@solidjs/web'
import { configKey } from '../utils/config-key.ts'
import Slider from '../index.ts'
import { createSliderStore } from '../store.ts'
import type { BlazeConfig, SlideChangeCallback } from '../types.ts'
import { SliderContext } from './context.ts'
import { element } from './element.ts'

export interface BlazeSliderProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  'ref'
> {
  /** Total number of slides for the initial layout and controls. */
  slides: number
  /** Options by media query. `all` is for every screen. */
  config?: BlazeConfig
  /** Called after every slide change. */
  onSlide?: SlideChangeCallback
  /** The slider itself, for methods like `next()`. */
  ref?: JSX.Ref<Slider>
}

/**
 * Put slides in `BlazeTrack` and build controls with `useBlazeSlider`.
 *
 * The ref is the slider itself, for methods like `next()`. The config and the
 * slides can change at any time, and it keeps showing the same slide.
 */
export function BlazeSlider(props: BlazeSliderProps): JSX.Element {
  const id = createUniqueId()
  // The slider sets this again when it starts, for the screen it's on.
  const start = untrack(() => props.config?.all?.loop === false) && 'start'
  let root!: HTMLElement
  const store = untrack(() => createSliderStore(props.slides, props.config))
  const context: NonNullable<typeof SliderContext.defaultValue> = {
    id,
    store,
    get slides() {
      return props.slides
    },
    get config() {
      return props.config
    },
  }

  // Configs are often written inline, so a new object isn't always a change.
  // A style that is text replaces everything, also what the slider has set.
  const latest = createMemo(
    () => {
      const { config, style } = props
      const text = typeof style === 'string' && style
      return { config, key: configKey([config, text]) }
    },
    { equals: (a, b) => a.key === b.key }
  )
  createEffect(latest, ({ config }) => store.getSlider()?.update(config), {
    defer: true,
  })

  const begin = () => {
    if (isServer) return
    const slider = new Slider(root, untrack(latest).config, store)
    slider.onSlide((...args) => props.onSlide?.(...args))
    // It can be several, in an array.
    const refs: unknown[] = [props.ref]
    for (const ref of refs.flat(Infinity))
      if (typeof ref === 'function') ref(slider)

    // Slides can come and go anywhere below.
    const observer = new MutationObserver(() => slider.refresh())
    observer.observe(slider.track, { childList: true })
    return () => {
      observer.disconnect()
      // It can still be in view, in a transition, so it has to keep its looks.
      slider.stop()
    }
  }

  return createComponent(SliderContext, {
    value: context,
    get children() {
      const rendered = element(
        'div',
        omit(props, 'slides', 'config', 'onSlide', 'ref', 'class'),
        {
          ref: (element: HTMLElement) => (root = element),
          'data-blaze': id,
          get class() {
            return ['blaze-slider', start, props.class]
          },
        }
      )
      // After the effects that put the slides in the page, but not as late as
      // `onSettled`, because refs have to be there in the one of the page.
      createRenderEffect(() => {}, begin)
      return rendered
    },
  })
}
