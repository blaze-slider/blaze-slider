<script lang="ts">
  import Controls from './Controls.svelte'
  import { BlazeSlider, BlazeTrack } from '../../src/svelte'

  const { slides }: { slides: number } = $props()
</script>

<BlazeSlider {slides}>
  <BlazeTrack>
    <div>{await Promise.resolve('a')}</div>
    <div>b</div>
  </BlazeTrack>
  <Controls />
</BlazeSlider>
