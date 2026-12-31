<script setup lang="ts">
import { useBlazeSlider } from 'blaze-slider/vue'

const slider = useBlazeSlider()
</script>

<template>
  <div class="controls">
    <button
      class="blaze-prev"
      :disabled="!slider.canPrev"
      @click="slider.prev()"
    >
      Previous
    </button>
    <div class="blaze-pagination">
      <button
        v-for="n in slider.pageCount"
        :key="n"
        :aria-label="`${n} of ${slider.pageCount}`"
        :class="{ active: slider.activePage === n - 1 }"
        :aria-current="slider.activePage === n - 1 ? 'page' : undefined"
        @click="slider.goTo(n - 1)"
      />
    </div>
    <button
      class="blaze-next"
      :disabled="!slider.canNext"
      @click="slider.next()"
    >
      Next
    </button>
  </div>
</template>
