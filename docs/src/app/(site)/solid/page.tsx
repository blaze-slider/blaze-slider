import {
  SliderControls,
  SliderStateTable,
  SliderHydration,
} from '@/components/slider-state';
import { CodeBlock } from '@/components/code-block';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Install } from '@/components/install';
import { Link } from '@/components/link';
import { UsagePreview } from '@/components/slider';

export const generateMetadata = docsMetadata('solid');

export default function SolidPage() {
  return (
    <DocsArticle slug="solid">
      <p>
        Blaze Slider lays out the slides on the server and handles dragging and
        transitions in the browser.
      </p>

      <h2 id="install">Install</h2>

      <Install />

      <h2 id="usage">Usage</h2>
      <p>
        Pass the total slide count to <code>BlazeSlider</code> and put the
        slides inside <code>BlazeTrack</code>. Drag the slides below to try it.
      </p>

      <CodeBlock lang="jsx">{`
import { For } from 'solid-js';
import { BlazeSlider, BlazeTrack } from 'blaze-slider/solid';

export function Example() {
  const slides = [1, 2, 3, 4, 5, 6];

  return (
    <BlazeSlider
      slides={slides.length}
      config={{ all: { slidesToShow: 3 } }}
    >
      <BlazeTrack>
        <For each={slides}>{n => <div>{n}</div>}</For>
      </BlazeTrack>
    </BlazeSlider>
  );
}
`}</CodeBlock>

      <UsagePreview />

      <h2 id="blazeslider">BlazeSlider</h2>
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
        Each direct child of <code>BlazeTrack</code> is one slide.
      </p>

      <h2 id="useblazeslider">useBlazeSlider</h2>
      <p>
        To build pagination dots or navigation buttons, call{' '}
        <code>useBlazeSlider()</code> in a child of <code>BlazeSlider</code>.
        Place it before or after <code>BlazeTrack</code>.
      </p>
      <p>
        The hook returns an accessor. If you assign it to <code>slider</code>,
        read <code>slider().activePage</code> in JSX to follow the current page.
      </p>
      <SliderControls />
      <SliderStateTable />
      <SliderHydration />
    </DocsArticle>
  );
}
