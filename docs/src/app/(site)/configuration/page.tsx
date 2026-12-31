import { CodeBlock, Version, Versions } from '@/components/code-block';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Link } from '@/components/link';
import { ExampleSlider } from '@/components/slider';

export const generateMetadata = docsMetadata('configuration');

export default function Configuration() {
  return (
    <DocsArticle slug="configuration">
      <p>
        The <code>config</code> object holds all of the slider's options,
        grouped by media query. Each group applies when its media query matches.
      </p>

      <Versions legend="Framework">
        <Version name="React">
          <CodeBlock lang="tsx">{`
import {
  type BlazeConfig,
  BlazeSlider,
} from 'blaze-slider/react';

const config: BlazeConfig = {
  all: { slidesToShow: 3 },
  '(max-width: 500px)': { slidesToShow: 1 },
};

export function Slider() {
  return <BlazeSlider slides={6} config={config}>{/* ... */}</BlazeSlider>;
}
`}</CodeBlock>
        </Version>
        <Version name="Vue">
          <CodeBlock lang="vue">{`
<script setup lang="ts">
  import {
    type BlazeConfig,
    BlazeSlider,
  } from 'blaze-slider/vue';

  const config: BlazeConfig = {
    all: { slidesToShow: 3 },
    '(max-width: 500px)': { slidesToShow: 1 },
  };
</script>

<template>
  <BlazeSlider :slides="6" :config="config">
    <!-- ... -->
  </BlazeSlider>
</template>
`}</CodeBlock>
        </Version>
        <Version name="Svelte">
          <CodeBlock lang="svelte">{`
<script lang="ts">
  import {
    type BlazeConfig,
    BlazeSlider,
  } from 'blaze-slider/svelte';

  const config: BlazeConfig = {
    all: { slidesToShow: 3 },
    '(max-width: 500px)': { slidesToShow: 1 },
  };
</script>

<BlazeSlider slides={6} {config}>
  <!-- ... -->
</BlazeSlider>
`}</CodeBlock>
        </Version>
        <Version name="Solid">
          <CodeBlock lang="tsx">{`
import {
  type BlazeConfig,
  BlazeSlider,
} from 'blaze-slider/solid';

const config: BlazeConfig = {
  all: { slidesToShow: 3 },
  '(max-width: 500px)': { slidesToShow: 1 },
};

export function Slider() {
  return <BlazeSlider slides={6} config={config}>{/* ... */}</BlazeSlider>;
}
`}</CodeBlock>
        </Version>
        <Version name="JavaScript">
          <CodeBlock lang="js">{`
import BlazeSlider from 'blaze-slider';

const config = {
  all: { slidesToShow: 3 },
  '(max-width: 500px)': { slidesToShow: 1 },
};

new BlazeSlider(el, config);
`}</CodeBlock>
        </Version>
      </Versions>

      <ul>
        <li>
          <strong>
            <code>all</code> is for every screen.
          </strong>{' '}
          It goes first, with the options that you always want.
        </li>
        <li>
          <strong>
            When multiple media queries match, their options are combined.
          </strong>{' '}
          If they set the same option, the last one wins, just like in a CSS
          stylesheet.
        </li>
        <li>
          <strong>All options have defaults.</strong> An option that you leave
          out uses its default.
        </li>
      </ul>

      <p>
        Media queries don't have to be about width. Any{' '}
        <Link href="https://developer.mozilla.org/en-US/docs/Web/CSS/Media_Queries/Using_media_queries">
          media query
        </Link>{' '}
        works:
      </p>

      <CodeBlock lang="ts">{`
const config: BlazeConfig = {
  all: { slidesToShow: 3, enableAutoplay: true },
  '(orientation: portrait)': { slidesToShow: 1 },
  '(prefers-reduced-motion)': { enableAutoplay: false },
};
`}</CodeBlock>

      <h2 id="slidestoshow">slidesToShow</h2>

      <p>
        Number of slides visible in the slider at a time. The default is{' '}
        <code>1</code>.
      </p>

      <CodeBlock lang="ts">{`
const config: BlazeConfig = {
  all: {
    slidesToShow: 3,
  },
};
`}</CodeBlock>

      <ExampleSlider config={{ all: { slidesToShow: 3 } }}>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </ExampleSlider>

      <div className="h-4" />

      <h2 id="slidestoscroll">slidesToScroll</h2>

      <p>
        Number of slides to scroll at a time. Pagination, navigation buttons and
        autoplay move by this many, and a drag or scroll always stops at a
        multiple of it. The default is <code>1</code>.
      </p>

      <CodeBlock lang="ts">{`
const config: BlazeConfig = {
  all: {
    slidesToScroll: 3,
    slidesToShow: 3,
  },
};
`}</CodeBlock>

      <ExampleSlider config={{ all: { slidesToShow: 3, slidesToScroll: 3 } }}>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </ExampleSlider>

      <div className="h-4" />

      <h2 id="slidegap">slideGap</h2>

      <p>
        Gap between slides using any CSS{' '}
        <Link href="https://developer.mozilla.org/en-US/docs/Learn/CSS/Building_blocks/Values_and_units#lengths">
          length unit
        </Link>
        . The default is <code>'20px'</code>.
      </p>

      <CodeBlock lang="ts">{`
const config: BlazeConfig = {
  all: {
    slideGap: '10px',
    slidesToShow: 3,
  },
};
`}</CodeBlock>

      <ExampleSlider config={{ all: { slideGap: '10px', slidesToShow: 3 } }}>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </ExampleSlider>

      <div className="h-4" />

      <h2 id="loop">loop</h2>

      <p>
        Whether the slider loops infinitely. The default is <code>true</code>.
      </p>

      <p>Without it, navigation stops at the first and last slides:</p>

      <CodeBlock lang="ts">{`
const config: BlazeConfig = {
  all: {
    loop: false,
    slidesToShow: 3,
  },
};
`}</CodeBlock>

      <ExampleSlider config={{ all: { loop: false, slidesToShow: 3 } }}>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </ExampleSlider>

      <div className="h-4" />

      <h2 id="draggable">draggable</h2>

      <p>
        Whether the slider can be dragged, swiped, or scrolled sideways with a
        trackpad or mouse wheel. The default is <code>true</code>.
      </p>

      <p>
        With <code>draggable: false</code> This slider can't be dragged or
        scrolled
      </p>

      <CodeBlock lang="ts">{`
const config: BlazeConfig = {
  all: {
    draggable: false,
    slidesToShow: 3,
  },
};
`}</CodeBlock>

      <ExampleSlider config={{ all: { draggable: false, slidesToShow: 3 } }}>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </ExampleSlider>

      <div className="h-4" />

      <h2 id="enableautoplay">enableAutoplay</h2>

      <p>
        Whether the slider automatically advances slides. Dragging, scrolling,
        or clicking inside the slider stops autoplay. For controls outside the
        slider, call <code>stopAutoplay()</code> when they're used. The default
        is <code>false</code>.
      </p>

      <CodeBlock lang="ts">{`
const config: BlazeConfig = {
  all: {
    enableAutoplay: true,
    autoplayInterval: 1500,
    slidesToShow: 3,
  },
};
`}</CodeBlock>

      <ExampleSlider
        config={{
          all: {
            slidesToShow: 3,
            enableAutoplay: true,
            autoplayInterval: 1500,
          },
        }}
      >
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </ExampleSlider>

      <div className="h-4" />

      <h2 id="autoplayinterval">autoplayInterval</h2>

      <p>Time in milliseconds between automatic slide transitions.</p>

      <p>
        The default is <code>3000</code> (3 seconds).
      </p>

      <CodeBlock lang="ts">{`
const config: BlazeConfig = {
  all: {
    autoplayInterval: 1000,
    enableAutoplay: true,
    slidesToShow: 3,
  },
};
`}</CodeBlock>

      <ExampleSlider
        config={{
          all: {
            enableAutoplay: true,
            autoplayInterval: 1000,
            slidesToShow: 3,
          },
        }}
      >
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </ExampleSlider>

      <div className="h-4" />

      <h2 id="autoplaydirection">autoplayDirection</h2>

      <p>
        Direction the slider moves during autoplay: <code>'to left'</code> or{' '}
        <code>'to right'</code>. The default is <code>'to left'</code>.
      </p>

      <CodeBlock lang="ts">{`
const config: BlazeConfig = {
  all: {
    autoplayDirection: 'to right',
    enableAutoplay: true,
    slidesToShow: 3,
  },
};
`}</CodeBlock>

      <ExampleSlider
        config={{
          all: {
            enableAutoplay: true,
            autoplayDirection: 'to right',
            slidesToShow: 3,
          },
        }}
      >
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </ExampleSlider>

      <div className="h-4" />

      <h2 id="transitionduration">transitionDuration</h2>

      <p>
        Duration in milliseconds for the slide transition animation. It's for
        pagination, navigation buttons and autoplay. After a drag or scroll, it
        depends on the speed. The default is <code>300</code>.
      </p>

      <CodeBlock lang="ts">{`
const config: BlazeConfig = {
  all: {
    transitionDuration: 800,
    enableAutoplay: true,
    autoplayInterval: 2000,
    slidesToShow: 3,
  },
};
`}</CodeBlock>

      <ExampleSlider
        config={{
          all: {
            enableAutoplay: true,
            transitionDuration: 800,
            slidesToShow: 3,
            autoplayInterval: 2000,
          },
        }}
      >
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </ExampleSlider>
    </DocsArticle>
  );
}
