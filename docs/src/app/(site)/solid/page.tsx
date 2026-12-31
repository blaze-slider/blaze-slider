import { SliderStateTable, SliderHydration } from '@/components/slider-state';
import { CodeBlock } from '@/components/code-block';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Install } from '@/components/install';
import { Link } from '@/components/link';
import { ExampleSlider } from '@/components/slider';

export const generateMetadata = docsMetadata('solid');

export default function SolidPage() {
  return (
    <DocsArticle slug="solid">
      <p>
        Build carousels in Solid with a server-rendered track and custom
        controls.
      </p>

      <h2 id="install">Install</h2>

      <Install />

      <h2 id="usage">Usage</h2>

      <p>
        Import the components from <code>blaze-slider/solid</code> and put your
        slides inside <code>BlazeTrack</code>.
      </p>

      <CodeBlock lang="jsx">{`
import { For } from 'solid-js';
import {
  useBlazeSlider,
  BlazeSlider,
  BlazeTrack,
} from 'blaze-slider/solid';

export function Slider() {
  return (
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
  );
}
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
              <code>ref</code>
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
        Define <code>Controls</code> in the same file. The hook returns an
        accessor. Read <code>slider()</code> inside JSX to track changes.
      </p>
      <CodeBlock lang="jsx">{`
function Controls() {
  const slider = useBlazeSlider();
  const pages = () => Array.from({ length: slider().pageCount }, (_, i) => i);

  return (
    <div class="controls">
      <button type="button" disabled={!slider().canPrev} onClick={() => slider().prev()}>
        Previous
      </button>
      <div class="dots">
        <For each={pages()}>
          {i => (
            <button
              type="button"
              aria-label={(i + 1) + ' of ' + slider().pageCount}
              aria-current={slider().activePage === i ? 'page' : undefined}
              onClick={() => slider().goTo(i)}
            />
          )}
        </For>
      </div>
      <button type="button" disabled={!slider().canNext} onClick={() => slider().next()}>
        Next
      </button>
    </div>
  );
}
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
