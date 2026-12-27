<script lang="ts">
  import { page } from '$app/state'
  import { fade } from 'svelte/transition'
  import 'blaze-slider/dist/blaze.css'
  import '../../../style.css'

  const { children } = $props()
</script>

<nav><a href="/">One</a> <a href="/more">More</a></nav>
{#key page.url.pathname}
  <div out:fade={{ duration: 300 }}>{@render children()}</div>
{/key}
