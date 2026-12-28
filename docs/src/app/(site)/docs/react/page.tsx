import { CodeBlock } from '@/components/code-block';
import { Definition, Definitions } from '@/components/definitions';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Link } from '@/components/link';
import { ExampleSlider } from '@/components/slider';

export const generateMetadata = docsMetadata('react');

export default function ReactPage() {
  return (
    <DocsArticle slug="react">
      <p>
        Import the components from <code>blaze-slider/react</code> and put your
        slides inside <code>BlazeTrack</code>.
      </p>

      <CodeBlock lang="jsx">{`
import { BlazePagination, BlazeSlider, BlazeTrack } from 'blaze-slider/react';

export function Example() {
  return (
    <BlazeSlider config={{ all: { slidesToShow: 3 } }}>
      <BlazeTrack>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </BlazeTrack>
      <BlazePagination />
    </BlazeSlider>
  );
}
`}</CodeBlock>

      <ExampleSlider config={{ all: { slidesToShow: 3 } }}>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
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
        <code>BlazeSlider</code> takes these on top of the props of a{' '}
        <code>{'<div>'}</code>:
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
        <Definition name="ref" type="Ref<Slider>">
          The slider, to call <Link href="#methods-and-events">methods</Link>{' '}
          on.
        </Definition>
      </Definitions>

      <h2 id="server-rendering">Server rendering</h2>

      <p>
        The HTML from the server already looks like the slider that's about to
        start, on every screen size. There's nothing to set up for it, in
        Next.js or anywhere else.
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
        For the pagination buttons, <code>BlazePagination</code> has to know how
        many slides there are. It counts them by itself, except in two cases:
      </p>

      <ul>
        <li>
          It comes before <code>BlazeTrack</code>.
        </li>
        <li>
          All the slides are in a single client component, like{' '}
          <code>{'<BlazeTrack><Slides /></BlazeTrack>'}</code>.
        </li>
      </ul>

      <p>
        Then tell it with <code>slides</code>. Without it, the pagination
        buttons show up when the slider starts.
      </p>

      <CodeBlock lang="jsx">{`
<BlazeSlider>
  <BlazePagination slides={photos.length} />
  <BlazeTrack>
    {photos.map((photo) => (
      <img key={photo.id} src={photo.url} alt={photo.alt} />
    ))}
  </BlazeTrack>
</BlazeSlider>
`}</CodeBlock>

      <h2 id="methods-and-events">Methods and events</h2>

      <p>
        The <code>ref</code> is the slider itself, and not its element. That one
        is in <code>slider.current.el</code>.
      </p>

      <CodeBlock lang="jsx">{`
'use client';

import { useRef, useState } from 'react';
import { BlazeSlider, BlazeTrack } from 'blaze-slider/react';

export function Example({ children }) {
  const slider = useRef(null);
  const [page, setPage] = useState(0);
  const next = () => slider.current?.next();

  return (
    <>
      <BlazeSlider ref={slider} onSlide={(page) => setPage(page)}>
        <BlazeTrack>{children}</BlazeTrack>
      </BlazeSlider>
      <button onClick={next}>Next</button>
      <p>Page {page + 1}</p>
    </>
  );
}
`}</CodeBlock>

      <p>The slider has these methods:</p>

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

      <p>
        In TypeScript, the type for the ref is the default export of{' '}
        <code>blaze-slider</code>:
      </p>

      <CodeBlock lang="tsx">{`
import type Slider from 'blaze-slider';

const slider = useRef<Slider>(null);
`}</CodeBlock>
    </DocsArticle>
  );
}
