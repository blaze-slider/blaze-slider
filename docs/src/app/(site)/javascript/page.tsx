import { Callout } from '@/components/callout';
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
            <th>Type</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>el</code>
            </td>
            <td>
              <code>HTMLElement</code>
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
              <code>BlazeConfig</code>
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
        Until the script runs, the browser doesn't know your configuration. It
        shows one slide at a time, and the slides jump when the slider starts:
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
        Match the initial layout to the slider configuration. This example sets{' '}
        <code>--slides-to-show</code> to 3 by default and 1 at widths up to
        500px, so the slides stay in place when the script starts.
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

      <table>
        <thead>
          <tr>
            <th>Variable</th>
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
        They have to be on the <code>.blaze-slider</code> element. With several
        sliders, give each one a class of its own.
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

      <h2 id="several-sliders">Several sliders</h2>

      <CodeBlock lang="js">{`
document.querySelectorAll('.blaze-slider').forEach((el) => {
  new BlazeSlider(el, config);
});
`}</CodeBlock>

      <p>
        Starting one is so fast that you rarely need to wait until it's in view.
      </p>

      <h2 id="script">Script</h2>

      <p>
        There are working examples on CodeSandbox,{' '}
        <Link href="https://codesandbox.io/s/blaze-slider-playground-ps0b9u">
          with a script tag
        </Link>{' '}
        and{' '}
        <Link href="https://codesandbox.io/s/blaze-slider-npm-playground-hm60ip?file=/src/index.js">
          with npm
        </Link>
        .
      </p>

      <h3 id="builds">Builds</h3>

      <table>
        <thead>
          <tr>
            <th>Build</th>
            <th>URL</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Production</td>
            <td>
              <code>
                https://unpkg.com/blaze-slider@latest/dist/blaze-slider.min.js
              </code>
            </td>
          </tr>
          <tr>
            <td>Development</td>
            <td>
              <code>
                https://unpkg.com/blaze-slider@latest/dist/blaze-slider.dev.js
              </code>
            </td>
          </tr>
          <tr>
            <td>CSS</td>
            <td>
              <code>https://unpkg.com/blaze-slider@latest/dist/blaze.css</code>
            </td>
          </tr>
        </tbody>
      </table>

      <Callout>
        The development build logs warnings for invalid configurations. Use it
        while building, then switch to the minified version for production.
      </Callout>

      <p>
        To pin a version, replace <code>latest</code> with it:
      </p>

      <CodeBlock>{`
https://unpkg.com/blaze-slider@1.0.0/dist/blaze-slider.min.js
`}</CodeBlock>

      <Callout type="warn">
        For production, consider self-hosting these files instead of loading
        them from unpkg.
      </Callout>
    </DocsArticle>
  );
}
