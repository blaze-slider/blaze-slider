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
        Build carousels in Svelte with full SSR support and zero layout shifts.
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
  <BlazePagination slides={4} />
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

      <h2 id="blazeprev-and-blazenext">BlazePrev and BlazeNext</h2>

      <p>
        Optional navigation buttons to the previous and next slides. They're
        empty by default, so put your own icon or text inside.
      </p>

      <CodeBlock lang="svelte">{`
<BlazeSlider config={{ all: { slidesToShow: 3 } }}>
  <BlazeTrack>
    <div>1</div>
    <div>2</div>
    <div>3</div>
    <div>4</div>
    <div>5</div>
    <div>6</div>
  </BlazeTrack>
  <BlazePrev />
  <BlazeNext />
</BlazeSlider>
`}</CodeBlock>

      <ExampleSlider config={{ all: { slidesToShow: 3 } }} withNavigation>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </ExampleSlider>

      <h2 id="blazepagination">BlazePagination</h2>

      <p>
        Optional pagination, with a button for each page. The current one has
        class <code>active</code>.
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
              Required. The number of slides, like <code>photos.length</code>.
              It's used to render the pagination buttons on the server, so they
              don't pop in when the slider starts.
            </td>
          </tr>
        </tbody>
      </table>

      <CodeBlock lang="svelte">{`
<BlazeSlider config={{ all: { slidesToShow: 3 } }}>
  <BlazeTrack>
    <div>1</div>
    <div>2</div>
    <div>3</div>
    <div>4</div>
    <div>5</div>
    <div>6</div>
  </BlazeTrack>
  <BlazePagination slides={6} />
</BlazeSlider>
`}</CodeBlock>

      <ExampleSlider config={{ all: { slidesToShow: 3 } }}>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </ExampleSlider>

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
