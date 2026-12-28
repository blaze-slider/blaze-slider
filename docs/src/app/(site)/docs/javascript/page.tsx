import { Callout } from '@/components/callout';
import { CodeBlock, Version, Versions } from '@/components/code-block';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { LayoutShiftDemo } from '@/components/layout-shift-demo';
import { Link } from '@/components/link';
import { ExampleSlider } from '@/components/slider';

export const generateMetadata = docsMetadata('javascript');

export default function JavaScriptPage() {
  return (
    <DocsArticle slug="javascript">
      <p>
        You don't need a framework. Write the markup, then start the slider on
        it.
      </p>

      <h2 id="install">Install</h2>

      <Versions legend="Install from">
        <Version name="npm">
          <CodeBlock lang="bash">{`
npm i blaze-slider
`}</CodeBlock>
        </Version>
        <Version name="script">
          <CodeBlock lang="html">{`
<link
  rel="stylesheet"
  href="https://unpkg.com/blaze-slider@latest/dist/blaze.css"
/>
<script src="https://unpkg.com/blaze-slider@latest/dist/blaze-slider.min.js"></script>
`}</CodeBlock>
        </Version>
      </Versions>

      <h2 id="markup">Markup</h2>

      <CodeBlock lang="html">{`
<div class="blaze-slider">
  <div class="blaze-container">
    <div class="blaze-track-container">
      <div class="blaze-track">
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
      </div>
    </div>
    <div class="blaze-pagination"></div>
  </div>
</div>
`}</CodeBlock>

      <p>
        The slider adds a pagination button for each page to{' '}
        <code>.blaze-pagination</code>. For navigation buttons to the previous
        and next slides, add a <code>{'<button>'}</code> with the class{' '}
        <code>blaze-prev</code> and one with <code>blaze-next</code>. All of
        these are optional, and can go anywhere inside{' '}
        <code>.blaze-slider</code>, also in elements of your own.
      </p>

      <Callout type="warn">
        The <code>.blaze-track</code> element must only contain slides. Nothing
        else can go inside it.
      </Callout>

      <h2 id="start-it">Start it</h2>

      <Versions legend="Start from">
        <Version name="npm">
          <CodeBlock lang="js">{`
import BlazeSlider from 'blaze-slider';
import 'blaze-slider/dist/blaze.css';

const el = document.querySelector('.blaze-slider');
const slider = new BlazeSlider(el, {
  all: { slidesToShow: 3 },
  '(max-width: 500px)': { slidesToShow: 1 },
});
`}</CodeBlock>
        </Version>
        <Version name="script">
          <CodeBlock lang="html">{`
<script>
  const el = document.querySelector('.blaze-slider');
  const slider = new BlazeSlider(el, {
    all: { slidesToShow: 3 },
    '(max-width: 500px)': { slidesToShow: 1 },
  });
</script>
`}</CodeBlock>
        </Version>
      </Versions>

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

      <p>
        There's no visual style to begin with, so the slides, pagination and
        navigation buttons look the way you make them.
      </p>

      <Callout>
        The CSS file is required here. The framework components have that CSS in
        their HTML, so they only need the file when your Content Security Policy
        doesn't allow inline styles.
      </Callout>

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
        <Link href="#methods">methods</Link> on.
      </p>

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
        To prevent that, set the same values in your CSS, for every media query:
      </p>

      <CodeBlock lang="css">{`
.blaze-slider {
  --slides-to-show: 3;
}

@media (max-width: 500px) {
  .blaze-slider {
    --slides-to-show: 1;
  }
}
`}</CodeBlock>

      <p>Now nothing moves:</p>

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
              <Link href="/docs/api/options#slidestoshow">
                <code>slidesToShow</code>
              </Link>
            </td>
          </tr>
          <tr>
            <td>
              <code>--slide-gap</code>
            </td>
            <td>
              <Link href="/docs/api/options#slidegap">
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

      <h2 id="methods">Methods</h2>

      <CodeBlock lang="js">{`
slider.next();
slider.prev(2);
slider.update({ all: { slidesToShow: 2 } });
`}</CodeBlock>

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
              <code>onSlide(callback)</code>
            </td>
            <td>
              Calls <code>callback</code> after every slide change. Returns a
              function that stops that.
            </td>
          </tr>
          <tr>
            <td>
              <code>update(config)</code>
            </td>
            <td>
              Changes the options. The slider keeps showing the same slide.
            </td>
          </tr>
          <tr>
            <td>
              <code>refresh()</code>
            </td>
            <td>
              Starts over with the current slides. Call it after you add or
              remove some.
            </td>
          </tr>
          <tr>
            <td>
              <code>destroy()</code>
            </td>
            <td>
              Stops the slider and removes everything it added to the page. It
              can't start again.
            </td>
          </tr>
        </tbody>
      </table>

      <h3 id="slide-changes">Slide changes</h3>

      <CodeBlock lang="js">{`
const unsubscribe = slider.onSlide(
  (pageIndex, firstSlideIndex, lastSlideIndex) => {
    console.log(\`Page \${pageIndex + 1}\`);
  }
);

// Stop listening
unsubscribe();
`}</CodeBlock>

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
