<!--
@component
A slider. Put a `BlazeTrack` with your slides in it, and `BlazePrev`,
`BlazeNext` and `BlazePagination` wherever you want them.

`bind:this` has methods like `next()`. The config and the slides can change at
any time, and it keeps showing the same slide.
-->
<script lang="ts">
  import { countSlides } from '#count-slides'
  import { getAllContexts, onMount, untrack } from 'svelte'
  import { configKey } from '../utils/config-key.ts'
  import Slider from '../index.ts'
  import { setSliderContext } from './context.ts'
  import type { BlazeSliderProps } from './types.ts'

  let {
    config,
    onSlide,
    class: className,
    children,
    ...props
  }: BlazeSliderProps = $props()

  const id = $props.id()
  const context = setSliderContext({
    id,
    get config() {
      return config
    },
  })
  context.count = countSlides(
    context,
    getAllContexts(),
    untrack(() => children)
  )

  let element: HTMLElement
  // Configs are often written inline, so a new object isn't always a change.
  // Svelte replaces all classes and styles, also the ones from the slider.
  const key = $derived(configKey([config, className, props.style]))
  let applied: string | undefined

  onMount(() => {
    const slider = new Slider(element, config)
    context.slider = slider
    applied = key
    slider.onSlide((...args) => onSlide?.(...args))
    // Slides can come and go without this component knowing.
    const observer = new MutationObserver(() => slider.refresh())
    observer.observe(slider.track, { childList: true })
    return () => {
      observer.disconnect()
      // It can still be in view, in a transition, so it has to keep its looks.
      slider.stop()
      context.slider = undefined
    }
  })

  $effect(() => {
    if (applied === key) return
    applied = key
    context.slider?.update(config)
  })

  /** Goes to the next page, or a number of pages ahead. */
  export function next(count?: number) {
    context.slider?.next(count)
  }

  /** Goes to the previous page, or a number of pages back. */
  export function prev(count?: number) {
    context.slider?.prev(count)
  }

  export function stopAutoplay() {
    context.slider?.stopAutoplay()
  }

  /** The slider itself, once it's on the page. */
  export function getSlider(): Slider | undefined {
    return context.slider
  }
</script>

<!-- The slider sets `start` again when it starts, for the screen it's on. -->
<div
  {...props}
  bind:this={element}
  data-blaze={id}
  class={['blaze-slider', { start: config?.all?.loop === false }, className]}
>
  {@render children?.()}
</div>
