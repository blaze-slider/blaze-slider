<!--
@component
Holds the slides. Every child is one. Goes inside `BlazeSlider`.
-->
<script lang="ts">
  import { getSliderContext } from './context.ts'
  import { layoutStyle } from './layout-style.ts'
  import type { BlazeTrackProps } from './types.ts'

  const { class: className, children, ...props }: BlazeTrackProps = $props()

  const context = getSliderContext('BlazeTrack')
</script>

<div class="blaze-track-container">
  <!-- Always there, because Svelte can't hydrate HTML that's empty on one side. -->
  <!-- svelte-ignore hydration_html_changed -->
  {@html layoutStyle(context)}
  <div {...props} class={['blaze-track', className]}>
    {@render children?.()}
  </div>
</div>
