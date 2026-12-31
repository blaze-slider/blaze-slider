<script setup lang="ts">
import Controls from '../components/Controls.vue'
import { ref, useTemplateRef } from 'vue'
import { BlazeSlider, BlazeTrack } from 'blaze-slider/vue'

const slider = useTemplateRef('slider')
const slides = ref(6)
const columns = ref(3)
const loop = ref(true)
const page = ref(0)
</script>

<template>
  <main>
    <h1>Nuxt</h1>
    <BlazeSlider
      :slides="slides"
      ref="slider"
      :config="{
        all: { slidesToShow: columns, loop },
        '(max-width: 500px)': { slidesToShow: 1 },
      }"
      @slide="(newPage) => (page = newPage)"
    >
      <BlazeTrack>
        <div v-for="slide in slides" :key="slide">{{ slide }}</div>
      </BlazeTrack>
      <Controls />
    </BlazeSlider>

    <p>Last change: page {{ page + 1 }}</p>
    <button @click="slides++">Add a slide</button>
    {{ ' ' }}
    <button @click="slides--">Remove a slide</button>
    {{ ' ' }}
    <button @click="columns = columns === 3 ? 2 : 3">
      Show {{ columns === 3 ? 2 : 3 }}
    </button>
    {{ ' ' }}
    <button @click="loop = !loop">
      {{ loop ? 'Stop at the ends' : 'Loop' }}
    </button>
    {{ ' ' }}
    <button @click="slider?.next(2)">2 ahead</button>
  </main>
</template>
