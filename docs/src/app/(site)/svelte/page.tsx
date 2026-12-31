import { SliderStateTable, SliderHydration } from '@/components/slider-state';
import { CodeBlock } from '@/components/code-block';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Install } from '@/components/install';
import { Link } from '@/components/link';
import { ExampleSlider } from '@/components/slider';

export const generateMetadata = docsMetadata('svelte');

export default function SveltePage() {
  return (
    <DocsArticle slug="svelte">
      <p>
        Build carousels in Svelte with a server-rendered track and custom
        controls.
      </p>

      <h2 id="install">Install</h2>

      <Install />

      <h2 id="usage">Usage</h2>

      <p>
        Import the components from <code>blaze-slider/svelte</code> and put your
        slides inside <code>BlazeTrack</code>.
      </p>

      <CodeBlock lang="svelte">{`
<script>
  import Controls from './Controls.svelte';
  import {
    BlazeSlider,
    BlazeTrack,
  } from 'blaze-slider/svelte';
</script>

<BlazeSlider
  slides={4}
  config={{
    all: { slidesToShow: 3 },
    '(max-width: 500px)': { slidesToShow: 1 },
  }}
>
  <BlazeTrack>
    <div>1</div>
    <div>2</div>
    <div>3</div>
    <div>4</div>
  </BlazeTrack>
  <Controls />
</BlazeSlider>
`}</CodeBlock>

      <ExampleSlider
        config={{
          all: { slidesToShow: 3 },
          '(max-width: 500px)': { slidesToShow: 1 },
        }}
        withNavigation
      >
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
      </ExampleSlider>

      <h2 id="blazeslider">BlazeSlider</h2>

      <p>
        The root component. It takes the slider's <code>config</code>, and all
        the other components go inside it.
      </p>

      <table>
        <thead>
          <tr>
            <th>Prop</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>slides</code>
            </td>
            <td>
              Required. The total number of slides, such as{' '}
              <code>photos.length</code>. Blaze uses this for the initial layout
              and page count.
            </td>
          </tr>
          <tr>
            <td>
              <code>config</code>
            </td>
            <td>
              The slider's options, grouped by media query. See{' '}
              <Link href="/configuration">Configuration</Link> for all of them.
            </td>
          </tr>
          <tr>
            <td>
              <code>onSlide</code>
            </td>
            <td>
              Called after every slide change, with <code>pageIndex</code>,{' '}
              <code>firstSlideIndex</code> and <code>lastSlideIndex</code>: the
              index of the current page, and of the first and last slides in
              view. They all start at 0.
            </td>
          </tr>
          <tr>
            <td>
              <code>bind:this</code>
            </td>
            <td>
              Gives you the slider, to call <Link href="/methods">methods</Link>{' '}
              like <code>next()</code> on.
            </td>
          </tr>
        </tbody>
      </table>

      <h2 id="blazetrack">BlazeTrack</h2>

      <p>
        Holds the slides. All of your slides should be children of this
        component, and each child becomes one slide. Anything that isn't a
        slide, like the pagination and navigation buttons, goes outside it,
        anywhere in <code>BlazeSlider</code>.
      </p>

      <h2 id="useblazeslider">useBlazeSlider</h2>
      <p>
        In <code>Controls.svelte</code>, call <code>useBlazeSlider()</code> to
        get a readable store. Use <code>$slider</code> to follow its current
        value.
      </p>
      <CodeBlock lang="svelte">{`
<script>
  import { useBlazeSlider } from 'blaze-slider/svelte';

  const slider = useBlazeSlider();
</script>

<div class="controls">
  <button type="button" disabled={!$slider.canPrev} onclick={() => $slider.prev()}>
    Previous
  </button>
  <div class="dots">
    {#each { length: $slider.pageCount }, i (i)}
      <button
        type="button"
        aria-label="{i + 1} of {$slider.pageCount}"
        aria-current={$slider.activePage === i ? 'page' : undefined}
        onclick={() => $slider.goTo(i)}
      ></button>
    {/each}
  </div>
  <button type="button" disabled={!$slider.canNext} onclick={() => $slider.next()}>
    Next
  </button>
</div>
`}</CodeBlock>
      <p>
        You control the markup and styling. Use the{' '}
        <Link href="/react#pagination">dot styles</Link> from the React example
        with these buttons, or replace them with your own UI.
      </p>
      <SliderStateTable />
      <SliderHydration />
    </DocsArticle>
  );
}
