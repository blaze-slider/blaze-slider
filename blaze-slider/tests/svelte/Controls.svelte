<script lang="ts">
  import { useBlazeSlider } from '../../src/svelte'
  const slider = useBlazeSlider()
</script>

<button
  class="blaze-prev"
  disabled={!$slider.canPrev}
  onclick={() => $slider.prev()}
>
  Previous
</button>
<div class="blaze-pagination">
  {#each { length: $slider.pageCount }, i (i)}
    <button
      class={{ active: $slider.activePage === i }}
      onclick={() => $slider.goTo(i)}
    >
      {i + 1}
    </button>
  {/each}
</div>
<button
  class="blaze-next next"
  disabled={!$slider.canNext}
  onclick={() => $slider.next()}
>
  Next
</button>
