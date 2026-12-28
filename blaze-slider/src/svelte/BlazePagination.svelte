<!--
@component
Gets a button for every page. The current one has the class `active`. Goes
anywhere inside `BlazeSlider`.
-->
<script lang="ts">
  import { untrack } from 'svelte'
  import { paginationHtml } from '../utils/firstRender.ts'
  import { getSliderContext, onAddedLater } from './context.ts'
  import type { BlazePaginationProps } from './types.ts'

  const { class: className, slides, ...props }: BlazePaginationProps = $props()

  const context = getSliderContext('BlazePagination')
  onAddedLater(context)
  // Only for the first render. After that the slider makes the buttons, and
  // because they came in as HTML, Svelte doesn't mind.
  // Without types it can be missing, and then the slider counts them.
  const html = untrack(() =>
    paginationHtml(context.id, slides ?? context.count, context.config)
  )
</script>

<div {...props} class={['blaze-pagination', className]}>
  <!-- svelte-ignore hydration_html_changed -->
  {@html html}
</div>
