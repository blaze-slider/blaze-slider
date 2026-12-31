import { SliderControls, SliderStateTable } from '@/components/slider-state';
import { CodeBlock, Version, Versions } from '@/components/code-block';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Install } from '@/components/install';
import { LayoutShiftDemo } from '@/components/layout-shift-demo';
import { Link } from '@/components/link';
import { UsagePreview } from '@/components/slider';

export const generateMetadata = docsMetadata('javascript');

export default function JavaScriptPage() {
  return (
    <DocsArticle slug="javascript">
      <p>
        You don't need a framework. Write the markup, then start the slider on
        it.
      </p>

      <h2 id="install">Install</h2>

      <Install withScript />

      <h2 id="usage">Usage</h2>
      <p id="markup">
        Put each slide directly inside <code>.blaze-track</code>. Blaze counts
        the slides when you start the slider.
      </p>

      <CodeBlock lang="html">{`
<div class="blaze-slider">
  <div class="blaze-track-container">
    <div class="blaze-track">
      <div>1</div>
      <div>2</div>
      <div>3</div>
      <div>4</div>
      <div>5</div>
      <div>6</div>
    </div>
  </div>
</div>
`}</CodeBlock>

      <p id="start-it">
        Start the slider after the markup is on the page. Drag the slides below
        to try it.
      </p>

      <Versions legend="Start from">
        <Version name="npm">
          <CodeBlock lang="js">{`
import BlazeSlider from 'blaze-slider';
import 'blaze-slider/dist/blaze.css';

const el = document.querySelector('.blaze-slider');
const slider = new BlazeSlider(el, {
  all: { slidesToShow: 3 },
});
`}</CodeBlock>
        </Version>
        <Version name="script">
          <CodeBlock lang="html">{`
<script>
  const el = document.querySelector('.blaze-slider');
  const slider = new BlazeSlider(el, {
    all: { slidesToShow: 3 },
  });
</script>
`}</CodeBlock>
        </Version>
      </Versions>

      <UsagePreview />

      <h2 id="blazeslider">BlazeSlider</h2>
      <table>
        <thead>
          <tr>
            <th>Parameter</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>el</code>
            </td>
            <td>
              The <code>.blaze-slider</code> element. Don't start more than one
              slider on it.
            </td>
          </tr>
          <tr>
            <td>
              <code>config</code>
            </td>
            <td>
              Optional. The same object as the <code>config</code> prop in the
              rest of the docs.
            </td>
          </tr>
        </tbody>
      </table>

      <p>
        What you get back is the slider, to call{' '}
        <Link href="/methods">methods</Link> on.
      </p>

      <h2 id="controls">Custom controls</h2>
      <p>
        To build pagination dots or navigation buttons, call{' '}
        <code>slider.subscribe(listener)</code>. The listener receives the
        current state immediately and again whenever it changes. Call the
        returned function to unsubscribe.
      </p>
      <SliderControls />
      <p>
        For a single read, use <code>slider.getSnapshot()</code>.
      </p>
      <SliderStateTable />

      <h2 id="layout-shifts">Layout shifts</h2>

      <p>
        By default, the browser shows one slide. If the slider is set to show
        three, the slides jump when JavaScript runs.
      </p>

      <LayoutShiftDemo
        config={{
          all: { slidesToShow: 3 },
          '(max-width: 500px)': { slidesToShow: 1 },
        }}
      >
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
      </LayoutShiftDemo>

      <p>
        To prevent the jump, set{' '}
        <code className="whitespace-nowrap">--slides-to-show</code> to match the
        slider. Here it’s 3 by default and 1 on screens up to 500px wide.
      </p>

      <LayoutShiftDemo
        fixCLS
        config={{
          all: { slidesToShow: 3 },
          '(max-width: 500px)': { slidesToShow: 1 },
        }}
      >
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
      </LayoutShiftDemo>

      <table className="max-[360px]:[&_code]:text-xs max-[360px]:[&_td]:pr-2">
        <thead>
          <tr>
            <th className="w-1/2">Variable</th>
            <th>Option</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>--slides-to-show</code>
            </td>
            <td>
              <Link href="/configuration#slidestoshow">
                <code>slidesToShow</code>
              </Link>
            </td>
          </tr>
          <tr>
            <td>
              <code>--slide-gap</code>
            </td>
            <td>
              <Link href="/configuration#slidegap">
                <code>slideGap</code>
              </Link>
            </td>
          </tr>
        </tbody>
      </table>

      <p>
        Set these variables on <code>.blaze-slider</code>. Give each slider its
        own class if their layouts differ.
      </p>

      <h2 id="onslide">onSlide</h2>

      <p>
        Pass it a function to call after every slide change. It returns another
        one, to stop listening.
      </p>

      <CodeBlock lang="js">{`
const unsubscribe = slider.onSlide(
  (pageIndex, firstSlideIndex, lastSlideIndex) => {
    console.log(\`Page \${pageIndex + 1}\`);
  }
);

// Stop listening
unsubscribe();
`}</CodeBlock>

      <p>Your function gets these arguments, in this order:</p>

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

      <h2 id="script">Using a CDN</h2>

      <p>
        You can load Blaze Slider directly from UNPKG without installing a
        package. Add the stylesheet to the <code>&lt;head&gt;</code> of your
        page.
      </p>

      <CodeBlock lang="html">{`
<link
  rel="stylesheet"
  href="https://unpkg.com/blaze-slider@2.2.0/dist/blaze.css"
/>
`}</CodeBlock>

      <p id="builds">
        Place these scripts after the <Link href="#markup">slider markup</Link>,
        just before <code>&lt;/body&gt;</code>. The first script makes{' '}
        <code>BlazeSlider</code> available globally. The second starts the
        slider.
      </p>

      <CodeBlock lang="html">{`
<script src="https://unpkg.com/blaze-slider@2.2.0/dist/blaze-slider.min.js"></script>
<script>
  const el = document.querySelector('.blaze-slider');
  const slider = new BlazeSlider(el, {
    all: { slidesToShow: 3 },
  });
</script>
`}</CodeBlock>

      <p>
        Keep the CSS and JavaScript URLs pinned to the same version. To see
        configuration warnings during development, replace{' '}
        <code>blaze-slider.min.js</code> with <code>blaze-slider.dev.js</code>.
      </p>
    </DocsArticle>
  );
}
