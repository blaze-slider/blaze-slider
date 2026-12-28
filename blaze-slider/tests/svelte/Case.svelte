<script module lang="ts">
  /** Different ways to write slides, and how many there are. */
  export const cases = {
    'one component': 3,
    'the pagination first': 3,
    'nested and empty elements': 5,
    'conditions and comments': 2,
    'html, and a list in a slide': 3,
    'a slider in a slide': 2,
    'no slides': 0,
  }
</script>

<script lang="ts">
  import type { Component } from 'svelte'
  import { BlazePagination, BlazeSlider, BlazeTrack } from '../../src/svelte'
  import List from './List.svelte'

  const { name }: { name: string } = $props()

  /** Without types, the number of slides can be missing. */
  const Uncounted = BlazePagination as Component<{ slides?: number }>
</script>

<BlazeSlider>
  {#if name === 'the pagination first'}
    <Uncounted />
  {/if}
  <BlazeTrack title="a > b">
    {#if name === 'one component' || name === 'the pagination first'}
      <List />
    {:else if name === 'nested and empty elements'}
      <div>
        <p>a <b>b</b></p>
        <br /><img alt="</div><div>" src="a.png" />
      </div>
      <img alt=">" src="b.png" />
      <a href="/a/">a</a>
      <svg><path d="M0 0" /></svg>
      <textarea value="<div>"></textarea>
    {:else if name === 'conditions and comments'}
      text
      {#if name}<div>a</div>{/if}
      {#if !name}<div>b</div>{/if}
      <!-- <div>c</div> -->
      {#key name}<div>d</div>{/key}
    {:else if name === 'html, and a list in a slide'}
      {@html '<div><!-- </div> --><hr></div><div class="blaze-track">b</div>'}
      <ul>
        <List />
      </ul>
    {:else if name === 'a slider in a slide'}
      <div>
        <BlazeSlider>
          <BlazeTrack><List /></BlazeTrack>
        </BlazeSlider>
      </div>
      <div>b</div>
    {/if}
  </BlazeTrack>
  {#if name !== 'the pagination first'}
    <Uncounted />
  {/if}
</BlazeSlider>
