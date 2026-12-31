<script lang="ts">
  import { useBlazeSlider } from 'blaze-slider/svelte'

  const slider = useBlazeSlider()
</script>

<div class="controls">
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
        aria-label="{i + 1} of {$slider.pageCount}"
        aria-current={$slider.activePage === i ? 'page' : undefined}
        onclick={() => $slider.goTo(i)}
      ></button>
    {/each}
  </div>
  <button
    class="blaze-next"
    disabled={!$slider.canNext}
    onclick={() => $slider.next()}
  >
    Next
  </button>
</div>
