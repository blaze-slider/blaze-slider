<!--
@component
A button to the next page. Goes anywhere inside `BlazeSlider`.
-->
<script lang="ts">
  import { getSliderContext, onAddedLater } from './context.ts'
  import type { BlazeButtonProps } from './types.ts'

  const { class: className, children, ...props }: BlazeButtonProps = $props()

  onAddedLater(getSliderContext('BlazeNext'))
</script>

<button
  type="button"
  aria-label="Next slide"
  {...props}
  class={['blaze-next', className]}
>
  {@render children?.()}
</button>
