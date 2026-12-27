import {
  type DefineComponent,
  defineComponent,
  h,
  normalizeClass,
  onMounted,
  onUnmounted,
  type PropType,
  provide,
  shallowRef,
  useId,
  watch,
} from 'vue'
import Slider from '../index.ts'
import type { BlazeConfig, SlideChangeCallback } from '../types.ts'
import { sliderKey } from './context.ts'

export interface BlazeSliderProps {
  /** Options by media query. `all` is for every screen. */
  config?: BlazeConfig
}

/** What a template ref on a `BlazeSlider` has. */
export interface BlazeSliderExposed {
  /** Goes to the next page, or a number of pages ahead. */
  next(count?: number): void
  /** Goes to the previous page, or a number of pages back. */
  prev(count?: number): void
  stopAutoplay(): void
  /** The slider itself, once it's on the page. */
  readonly slider: Slider | undefined
}

// The types are spelled out because inferred ones differ between Vue versions.
/**
 * A slider. Put a `BlazeTrack` with your slides in it, and `BlazePrev`,
 * `BlazeNext` and `BlazePagination` wherever you want them.
 *
 * Emits `slide` after every slide change. The config and the slides can change
 * at any time, and it keeps showing the same slide.
 */
export const BlazeSlider = defineComponent({
  name: 'BlazeSlider',
  props: { config: Object as PropType<BlazeConfig> },
  emits: {
    slide: (_page: number, _firstSlide: number, _lastSlide: number) => true,
  },
  setup(props, { attrs, emit, expose, slots }) {
    const id = useId()
    const element = shallowRef<HTMLElement>()
    const slider = shallowRef<Slider>()
    let observer: MutationObserver | undefined

    provide(sliderKey, { id, props, slider, slides: {} })
    expose({
      next: (count?: number) => slider.value?.next(count),
      prev: (count?: number) => slider.value?.prev(count),
      stopAutoplay: () => slider.value?.stopAutoplay(),
      slider,
    })

    onMounted(() => {
      const current = new Slider(element.value!, props.config)
      slider.value = current
      current.onSlide((...args) => emit('slide', ...args))
      // Slides can come and go without this component rendering.
      observer = new MutationObserver(() => current.refresh())
      observer.observe(current.track, { childList: true })
    })

    // Configs are often written inline, so a new object isn't always a change.
    // Vue can replace all classes and styles, also the ones from the slider.
    watch(
      () =>
        JSON.stringify([
          props.config,
          normalizeClass(attrs.class),
          attrs.style,
        ]),
      () => slider.value?.update(props.config),
      { flush: 'post' }
    )

    onUnmounted(() => {
      observer?.disconnect()
      // It can still be in view, in a transition, so it has to keep its looks.
      slider.value?.stop()
      slider.value = undefined
    })

    return () =>
      h(
        'div',
        {
          ref: element,
          'data-blaze': id,
          // The slider sets `start` again when it starts, for the screen it's on.
          class: ['blaze-slider', { start: props.config?.all?.loop === false }],
        },
        slots.default?.()
      )
  },
}) as unknown as DefineComponent<
  BlazeSliderProps,
  BlazeSliderExposed,
  {},
  {},
  {},
  {},
  {},
  { slide: SlideChangeCallback }
>
