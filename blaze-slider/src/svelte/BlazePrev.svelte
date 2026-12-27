<!--
@component
A button to the previous page. Goes anywhere inside `BlazeSlider`.
-->
<script lang="ts">
  import { getSliderContext, onAddedLater } from './context.ts'
  import type { BlazeButtonProps } from './types.ts'

  const { class: className, children, ...props }: BlazeButtonProps = $props()

  onAddedLater(getSliderContext('BlazePrev'))
</script>

<button
  type="button"
  aria-label="Previous slide"
  {...props}
  class={['blaze-prev', className]}
>
  {@render children?.()}
</button>
