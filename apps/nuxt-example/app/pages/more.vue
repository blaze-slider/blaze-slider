<script setup lang="ts">
import {
  BlazeNext,
  BlazePagination,
  BlazePrev,
  BlazeSlider,
  BlazeTrack,
} from 'blaze-slider/vue'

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
  'No dots on a phone': {
    all: { slidesToShow: 2 },
    '(max-width: 500px)': { enablePagination: false },
  },
  'More room than slides': {
    all: { slidesToShow: 8 },
    '(max-width: 900px)': { slidesToShow: 2 },
  },
}
const { data: photos } = await useFetch('/api/photos')
</script>

<template>
  <main>
    <h1>More</h1>
    <section v-for="(config, title) in examples" :key="title">
      <h2>{{ title }}</h2>
      <BlazeSlider :config="config">
        <BlazeTrack>
          <div v-for="slide in 6" :key="slide">{{ slide }}</div>
        </BlazeTrack>
        <div class="controls">
          <BlazePrev>Previous</BlazePrev>
          <BlazePagination />
          <BlazeNext>Next</BlazeNext>
        </div>
      </BlazeSlider>
    </section>

    <h2>Slides are components, from the server</h2>
    <BlazeSlider :config="{ all: { slidesToShow: 3 } }">
      <BlazeTrack>
        <PhotoSlide v-for="photo in photos" :key="photo" :name="photo" />
      </BlazeTrack>
      <div class="controls"><BlazePagination /></div>
    </BlazeSlider>

    <h2>Dots first, slides in one component</h2>
    <BlazeSlider :config="{ all: { slidesToShow: 3 } }">
      <div class="controls"><BlazePagination :slides="5" /></div>
      <BlazeTrack><AllSlides /></BlazeTrack>
    </BlazeSlider>
  </main>
</template>
