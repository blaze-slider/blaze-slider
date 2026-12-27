<script lang="ts">
  import { BlazePagination, BlazeSlider, BlazeTrack } from '../../src/svelte'

  const { slides }: { slides?: number } = $props()
</script>

<BlazeSlider>
  <BlazeTrack>
    <div>{await Promise.resolve('a')}</div>
    <div>b</div>
  </BlazeTrack>
  <BlazePagination {slides} />
</BlazeSlider>
