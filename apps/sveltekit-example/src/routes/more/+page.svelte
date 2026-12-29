<script lang="ts">
  import {
    BlazeNext,
    BlazePagination,
    BlazePrev,
    BlazeSlider,
    BlazeTrack,
  } from 'blaze-slider/svelte'
  import type { PageProps } from './$types'
  import AllSlides from './AllSlides.svelte'
  import PhotoSlide from './PhotoSlide.svelte'

  const { data }: PageProps = $props()

  /** Things that make it harder to know the dots before the script runs. */
  const examples = {
    'Different at every width': {
      all: { slidesToShow: 3, slidesToScroll: 3 },
      '(max-width: 900px)': { slidesToShow: 2, slidesToScroll: 2 },
      '(max-width: 500px)': { slidesToShow: 1, slidesToScroll: 1 },
    },
    'Combined media queries, no loop': {
      all: { slidesToShow: 3, loop: false },
      '(max-width: 900px)': { slidesToScroll: 2 },
      '(max-width: 500px)': { slidesToShow: 2 },
    },
    'More room than slides': {
      all: { slidesToShow: 8 },
      '(max-width: 900px)': { slidesToShow: 2 },
    },
  }
</script>

<main>
  <h1>More</h1>
  {#each Object.entries(examples) as [title, config] (title)}
    <section>
      <h2>{title}</h2>
      <BlazeSlider {config}>
        <BlazeTrack>
          {#each { length: 6 }, i}
            <div>{i + 1}</div>
          {/each}
        </BlazeTrack>
        <div class="controls">
          <BlazePrev>Previous</BlazePrev>
          <BlazePagination slides={6} />
          <BlazeNext>Next</BlazeNext>
        </div>
      </BlazeSlider>
    </section>
  {/each}

  <h2>Slides are components, from the server</h2>
  <BlazeSlider config={{ all: { slidesToShow: 3 } }}>
    <BlazeTrack>
      {#each data.photos as photo (photo)}
        <PhotoSlide name={photo} />
      {/each}
    </BlazeTrack>
    <div class="controls"><BlazePagination slides={data.photos.length} /></div>
  </BlazeSlider>

  <h2>Dots first, slides in one component</h2>
  <BlazeSlider config={{ all: { slidesToShow: 3 } }}>
    <div class="controls"><BlazePagination slides={5} /></div>
    <BlazeTrack><AllSlides /></BlazeTrack>
  </BlazeSlider>
</main>
