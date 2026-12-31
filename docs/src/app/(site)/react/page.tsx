import { SliderStateTable, SliderHydration } from '@/components/slider-state';
import { CodeBlock } from '@/components/code-block';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Install } from '@/components/install';
import { Link } from '@/components/link';
import { ExampleSlider } from '@/components/slider';

export const generateMetadata = docsMetadata('react');

export default function ReactPage() {
  return (
    <DocsArticle slug="react">
      <p>
        Blaze Slider lays out the slides on the server and handles dragging and
        transitions in the browser. Build your own controls with{' '}
        <code>useBlazeSlider</code>.
      </p>

      <h2 id="install">Install</h2>
      <Install />

      <h2 id="usage">Usage</h2>
      <p>
        Pass the total slide count to <code>BlazeSlider</code> and put the
        slides inside <code>BlazeTrack</code>. The arrows and dots below are
        ordinary React buttons.
      </p>

      <ExampleSlider config={{ all: { slidesToShow: 3 } }} withNavigation>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </ExampleSlider>

      <CodeBlock lang="jsx">{`
'use client';

import {
  BlazeSlider,
  BlazeTrack,
  useBlazeSlider,
} from 'blaze-slider/react';

export function Example() {
  const slides = [1, 2, 3, 4, 5, 6];

  return (
    <BlazeSlider
      slides={slides.length}
      config={{ all: { slidesToShow: 3 } }}
    >
      <BlazeTrack>
        {slides.map(n => <div key={n}>{n}</div>)}
      </BlazeTrack>
      <Controls />
    </BlazeSlider>
  );
}

function Controls() {
  const {
    activePage, pageCount, goTo,
    canPrev, canNext, prev, next,
  } = useBlazeSlider();

  return (
    <div className="controls">
      <button type="button" disabled={!canPrev} onClick={() => prev()}>
        Previous
      </button>
      <div className="dots">
        {Array.from({ length: pageCount }, (_, page) => (
          <button
            key={page}
            type="button"
            aria-label={\`\${page + 1} of \${pageCount}\`}
            aria-current={activePage === page ? 'page' : undefined}
            onClick={() => goTo(page)}
          />
        ))}
      </div>
      <button type="button" disabled={!canNext} onClick={() => next()}>
        Next
      </button>
    </div>
  );
}
`}</CodeBlock>

      <h2 id="pagination">Pagination dots</h2>
      <p>
        Render one dot per page. For example, six slides with{' '}
        <code>slidesToScroll: 3</code> and <code>slidesToShow: 3</code>
        give you two dots. Use <code>aria-current</code> to style the active dot
        and keep the button large enough to click.
      </p>
      <CodeBlock lang="css">{`
.controls, .dots {
  display: flex;
  align-items: center;
  justify-content: center;
}

.controls { gap: 12px; }

.dots button {
  display: grid;
  place-items: center;
  width: 12px;
  height: 32px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.dots button::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.2;
  transition: opacity 150ms;
}

.dots button:hover::before { opacity: 0.5; }
.dots button[aria-current]::before { opacity: 1; }
`}</CodeBlock>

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
              Required. The total number of slides, like{' '}
              <code>photos.length</code>. Blaze uses it to render the layout and
              controls on the server.
            </td>
          </tr>
          <tr>
            <td>
              <code>config</code>
            </td>
            <td>
              Options grouped by media query. See{' '}
              <Link href="/configuration">Configuration</Link>.
            </td>
          </tr>
          <tr>
            <td>
              <code>onSlide</code>
            </td>
            <td>
              Called after a slide change with the page index and the indices of
              the first and last slides in view. All three start at 0.
            </td>
          </tr>
          <tr>
            <td>
              <code>ref</code>
            </td>
            <td>
              Access the <Link href="/methods">slider instance</Link> from
              outside the slider.
            </td>
          </tr>
        </tbody>
      </table>

      <h2 id="blazetrack">BlazeTrack</h2>
      <p>
        Each direct child is a slide. Place controls outside the track, anywhere
        inside <code>BlazeSlider</code>.
      </p>

      <h2 id="useblazeslider">useBlazeSlider</h2>
      <p>
        Call the hook in a child of <code>BlazeSlider</code>. The controls can
        appear before or after the track.
      </p>
      <SliderStateTable />
      <SliderHydration />
    </DocsArticle>
  );
}
