<script module lang="ts">
  import type { BlazeConfig, SlideChangeCallback } from '../../src/svelte'

  export const three: BlazeConfig = { all: { slidesToShow: 3 } }

  export function createState(config = three, slides = 'abcdef') {
    const state = $state({
      config,
      slides: [...slides],
      class: 'mine',
      style: undefined as string | undefined,
      title: 'one',
      more: true,
      onSlide: undefined as SlideChangeCallback | undefined,
    })
    return state
  }
</script>

<script lang="ts">
  import { BlazeSlider, BlazeTrack } from '../../src/svelte'

  const {
    state,
    onmount,
  }: {
    state: ReturnType<typeof createState>
    onmount?: (slider: BlazeSlider) => void
  } = $props()

  import Controls from './Controls.svelte'
  let slider: BlazeSlider
  $effect(() => onmount?.(slider))
</script>

<BlazeSlider
  slides={state.slides.length}
  bind:this={slider}
  config={state.config}
  class={state.class}
  style={state.style}
  title={state.title}
  onSlide={state.onSlide}
>
  <BlazeTrack class="track">
    {#each state.slides as slide (slide)}
      <div>{slide}</div>
    {/each}
  </BlazeTrack>
  {#if state.more}<Controls />{/if}
</BlazeSlider>
