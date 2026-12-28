import { CodeBlock } from '@/components/code-block';
import { Definition, Definitions } from '@/components/definitions';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Link } from '@/components/link';
import { ExampleSlider } from '@/components/slider';

export const generateMetadata = docsMetadata('svelte');

export default function SveltePage() {
  return (
    <DocsArticle slug="svelte">
      <p>
        Import the components from <code>blaze-slider/svelte</code> and put your
        slides inside <code>BlazeTrack</code>.
      </p>

      <CodeBlock lang="svelte">{`
<script>
  import { BlazePagination, BlazeSlider, BlazeTrack } from 'blaze-slider/svelte';
</script>

<BlazeSlider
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
  <BlazePagination />
</BlazeSlider>
`}</CodeBlock>

      <ExampleSlider
        config={{
          all: { slidesToShow: 3 },
          '(max-width: 500px)': { slidesToShow: 1 },
        }}
      >
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
      </ExampleSlider>

      <h2 id="components">Components</h2>

      <Definitions>
        <Definition name="BlazeSlider">
          The slider. Everything else goes inside it.
        </Definition>
        <Definition name="BlazeTrack">
          Holds the slides. Each child is one slide.
        </Definition>
        <Definition name="BlazePrev">
          Optional navigation button to the previous slides.
        </Definition>
        <Definition name="BlazeNext">
          Optional navigation button to the next slides.
        </Definition>
        <Definition name="BlazePagination">
          Optional pagination, with a button for each page. The current one has
          class <code>active</code>.
        </Definition>
      </Definitions>

      <h2 id="props">Props</h2>

      <p>
        <code>BlazeSlider</code> has these:
      </p>

      <Definitions>
        <Definition name="config" type="BlazeConfig">
          The options, by media query. See{' '}
          <Link href="/docs#configuration">Configuration</Link>.
        </Definition>
        <Definition
          name="onSlide"
          type="(pageIndex, firstSlideIndex, lastSlideIndex) => void"
        >
          Called after every slide change.
        </Definition>
        <Definition name="bind:this" type="BlazeSlider">
          Has <code>next()</code>, <code>prev()</code> and{' '}
          <code>stopAutoplay()</code>, and the slider itself.
        </Definition>
      </Definitions>

      <h2 id="server-rendering">Server rendering</h2>

      <p>
        The HTML from the server already looks like the slider that's about to
        start, on every screen size. There's nothing to set up for it, in
        SvelteKit or anywhere else.
      </p>

      <ul>
        <li>
          <strong>The slides have their size.</strong> Nothing moves when the
          slider starts, and you don't write any CSS for it.
        </li>
        <li>
          <strong>The pagination has its buttons.</strong> They don't pop in
          later, and each media query in <code>config</code> shows the right
          number of them.
        </li>
      </ul>

      <p>
        For the pagination buttons, the server has to know how many slides there
        are. It renders what's in <code>BlazeSlider</code> twice, the first time
        only to count them. That doesn't work when something in it uses{' '}
        <code>await</code>. Then tell <code>BlazePagination</code> with{' '}
        <code>slides</code>, or the pagination buttons show up when the slider
        starts.
      </p>

      <CodeBlock lang="svelte">{`
<BlazeSlider>
  <BlazeTrack>
    {#each photos as photo (photo.id)}
      <img src={await getUrl(photo)} alt={photo.alt} />
    {/each}
  </BlazeTrack>
  <BlazePagination slides={photos.length} />
</BlazeSlider>
`}</CodeBlock>

      <h2 id="methods-and-events">Methods and events</h2>

      <CodeBlock lang="svelte">{`
<script>
  import { BlazeSlider, BlazeTrack } from 'blaze-slider/svelte';

  let { children } = $props();
  let slider;
  let page = $state(0);
</script>

<BlazeSlider bind:this={slider} onSlide={(newPage) => (page = newPage)}>
  <BlazeTrack>{@render children()}</BlazeTrack>
</BlazeSlider>
<button onclick={() => slider.next()}>Next</button>
<p>Page {page + 1}</p>
`}</CodeBlock>

      <p>
        <code>bind:this</code> gives you these methods:
      </p>

      <table>
        <thead>
          <tr>
            <th>Method</th>
            <th>What it does</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>next(count)</code>
            </td>
            <td>
              Goes to the next page, or <code>count</code> pages ahead.
            </td>
          </tr>
          <tr>
            <td>
              <code>prev(count)</code>
            </td>
            <td>
              Goes to the previous page, or <code>count</code> pages back.
            </td>
          </tr>
          <tr>
            <td>
              <code>stopAutoplay()</code>
            </td>
            <td>Stops the slider from moving by itself.</td>
          </tr>
          <tr>
            <td>
              <code>getSlider()</code>
            </td>
            <td>Returns the slider itself.</td>
          </tr>
        </tbody>
      </table>

      <p>
        <code>onSlide</code> is called with these, in this order:
      </p>

      <table>
        <thead>
          <tr>
            <th>Argument</th>
            <th>What it is</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>pageIndex</code>
            </td>
            <td>Index of the current page. The first is 0.</td>
          </tr>
          <tr>
            <td>
              <code>firstSlideIndex</code>
            </td>
            <td>Index of the first slide in view.</td>
          </tr>
          <tr>
            <td>
              <code>lastSlideIndex</code>
            </td>
            <td>Index of the last slide in view.</td>
          </tr>
        </tbody>
      </table>

      <h2 id="scoped-styles">Scoped styles</h2>

      <p>
        Styles in a Svelte component don't reach the elements that these
        components render. Use <code>:global()</code>:
      </p>

      <CodeBlock lang="svelte">{`
<style>
  :global(.blaze-pagination button) {
    border-radius: 50%;
  }
</style>
`}</CodeBlock>

      <p>
        The same goes for a class that you put on one of them, like{' '}
        <code>{'<BlazeTrack class="photos">'}</code>.
      </p>
    </DocsArticle>
  );
}
