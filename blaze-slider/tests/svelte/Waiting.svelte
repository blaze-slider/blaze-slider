<script lang="ts">
  import type { Component } from 'svelte'
  import { BlazePagination, BlazeSlider, BlazeTrack } from '../../src/svelte'

  const { slides }: { slides?: number } = $props()

  /** Without types, the number of slides can be missing. */
  const Uncounted = BlazePagination as Component<{ slides?: number }>
</script>

<BlazeSlider>
  <BlazeTrack>
    <div>{await Promise.resolve('a')}</div>
    <div>b</div>
  </BlazeTrack>
  <Uncounted {slides} />
</BlazeSlider>
