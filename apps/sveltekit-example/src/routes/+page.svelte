<script lang="ts">
  import Controls from '../Controls.svelte'
  import { BlazeSlider, BlazeTrack } from 'blaze-slider/svelte'

  let slider: BlazeSlider
  let slides = $state(6)
  let columns = $state(3)
  let loop = $state(true)
  let page = $state(0)
</script>

<main>
  <h1>SvelteKit</h1>
  <BlazeSlider
    {slides}
    bind:this={slider}
    config={{
      all: { slidesToShow: columns, loop },
      '(max-width: 500px)': { slidesToShow: 1 },
    }}
    onSlide={(newPage) => (page = newPage)}
  >
    <BlazeTrack>
      {#each { length: slides }, i}
        <div>{i + 1}</div>
      {/each}
    </BlazeTrack>
    <Controls />
  </BlazeSlider>

  <p>Last change: page {page + 1}</p>
  <button onclick={() => slides++}>Add a slide</button>
  <button onclick={() => slides--}>Remove a slide</button>
  <button onclick={() => (columns = columns === 3 ? 2 : 3)}>
    Show {columns === 3 ? 2 : 3}
  </button>
  <button onclick={() => (loop = !loop)}>
    {loop ? 'Stop at the ends' : 'Loop'}
  </button>
  <button onclick={() => slider.next(2)}>2 ahead</button>
</main>
