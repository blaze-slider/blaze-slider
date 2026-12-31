<!--
@component
Put slides in `BlazeTrack` and build controls with `useBlazeSlider`.

`bind:this` has methods like `next()`. The config and the slides can change at
any time, and it keeps showing the same slide.
-->
<script lang="ts">
  import { createSliderStore } from '../store.ts'
  import { onMount, untrack } from 'svelte'
  import { configKey } from '../utils/config-key.ts'
  import Slider from '../index.ts'
  import { setSliderContext } from './context.ts'
  import type { BlazeSliderProps } from './types.ts'

  let {
    slides,
    config,
    onSlide,
    class: className,
    children,
    ...props
  }: BlazeSliderProps = $props()

  const id = $props.id()
  const store = untrack(() => createSliderStore(slides, config))
  setSliderContext({
    id,
    store,
    get slides() {
      return slides
    },
    get config() {
      return config
    },
  })
  let element: HTMLElement
  // Configs are often written inline, so a new object isn't always a change.
  // Svelte replaces all classes and styles, also the ones from the slider.
  const key = $derived(configKey([config, className, props.style]))
  let applied: string | undefined

  onMount(() => {
    const slider = new Slider(element, config, store)
    applied = key
    slider.onSlide((...args) => onSlide?.(...args))
    // Slides can come and go without this component knowing.
    const observer = new MutationObserver(() => slider.refresh())
    observer.observe(slider.track, { childList: true })
    return () => {
      observer.disconnect()
      // It can still be in view, in a transition, so it has to keep its looks.
      slider.stop()
    }
  })

  $effect(() => {
    if (applied === key) return
    applied = key
    store.getSlider()?.update(config)
  })

  /** Goes to the next page, or a number of pages ahead. */
  export function next(count?: number) {
    store.getSlider()?.next(count)
  }

  /** Goes to the previous page, or a number of pages back. */
  export function prev(count?: number) {
    store.getSlider()?.prev(count)
  }

  export function goTo(page: number) {
    store.getSlider()?.goTo(page)
  }

  export function stopAutoplay() {
    store.getSlider()?.stopAutoplay()
  }

  /** The slider itself, once it's on the page. */
  export function getSlider(): Slider | undefined {
    return store.getSlider() ?? undefined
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
