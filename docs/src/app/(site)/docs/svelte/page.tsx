import { CodeBlock } from '@/components/code-block';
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

      <h2 id="blazeslider">BlazeSlider</h2>

      <p>The slider. Everything else goes inside it.</p>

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
              The options, by media query. See{' '}
              <Link href="/docs#configuration">Configuration</Link>.
            </td>
          </tr>
          <tr>
            <td>
              <code>onSlide</code>
            </td>
            <td>
              Called after every slide change. See its{' '}
              <Link href="#onslide">arguments</Link>.
            </td>
          </tr>
          <tr>
            <td>
              <code>bind:this</code>
            </td>
            <td>
              The slider, to call <Link href="/docs/api/methods">methods</Link>{' '}
              on.
            </td>
          </tr>
        </tbody>
      </table>

      <h3 id="onslide">onSlide</h3>

      <p>
        Called after every slide change, with these arguments in this order:
      </p>

      <table>
        <thead>
          <tr>
            <th>Argument</th>
            <th>Description</th>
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

      <CodeBlock lang="svelte">{`
<BlazeSlider
  onSlide={(pageIndex, firstSlideIndex, lastSlideIndex) => {
    console.log(\`Page \${pageIndex + 1}\`);
  }}
>
  <!-- ... -->
</BlazeSlider>
`}</CodeBlock>

      <h2 id="blazetrack">BlazeTrack</h2>

      <p>
        Holds the slides. All of your slides should be children of this
        component, and each child becomes one slide. Anything that isn't a
        slide, like the pagination and navigation buttons, goes outside it,
        anywhere in <code>BlazeSlider</code>.
      </p>

      <h2 id="blazeprev-and-blazenext">BlazePrev and BlazeNext</h2>

      <p>Optional navigation buttons to the previous and next slides.</p>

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
              How many slides there are. Only needed for{' '}
              <Link href="#server-rendering">server rendering</Link>, when it
              can't count them by itself.
            </td>
          </tr>
        </tbody>
      </table>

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
