import { SliderStateTable, SliderHydration } from '@/components/slider-state';
import { CodeBlock } from '@/components/code-block';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Install } from '@/components/install';
import { Link } from '@/components/link';
import { ExampleSlider } from '@/components/slider';

export const generateMetadata = docsMetadata('vue');

export default function VuePage() {
  return (
    <DocsArticle slug="vue">
      <p>
        Build carousels in Vue with a server-rendered track and custom controls.
      </p>

      <h2 id="install">Install</h2>

      <Install />

      <h2 id="usage">Usage</h2>

      <p>
        Import the components from <code>blaze-slider/vue</code> and put your
        slides inside <code>BlazeTrack</code>.
      </p>

      <CodeBlock lang="vue">{`
<script setup>
  import Controls from './Controls.vue';
  import {
    BlazeSlider,
    BlazeTrack,
  } from 'blaze-slider/vue';
</script>

<template>
  <BlazeSlider
    :slides="4"
    :config="{
      all: { slidesToShow: 3 },
      '(max-width: 500px)': { slidesToShow: 1 },
    }"
  >
    <BlazeTrack>
      <div>1</div>
      <div>2</div>
      <div>3</div>
      <div>4</div>
    </BlazeTrack>
    <Controls />
  </BlazeSlider>
</template>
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
              <code>:slides</code>
            </td>
            <td>
              Required. The total number of slides, such as{' '}
              <code>photos.length</code>. Blaze uses this for the initial layout
              and page count.
            </td>
          </tr>
          <tr>
            <td>
              <code>:config</code>
            </td>
            <td>
              The slider's options, grouped by media query. See{' '}
              <Link href="/configuration">Configuration</Link> for all of them.
            </td>
          </tr>
          <tr>
            <td>
              <code>@slide</code>
            </td>
            <td>
              Emitted after every slide change, with <code>pageIndex</code>,{' '}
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
        In <code>Controls.vue</code>, call <code>useBlazeSlider()</code> in
        setup. Vue unwraps the returned ref in the template. In JavaScript use{' '}
        <code>slider.value</code>.
      </p>
      <CodeBlock lang="vue">{`
<script setup>
  import { useBlazeSlider } from 'blaze-slider/vue';

  const slider = useBlazeSlider();
</script>

<template>
  <div class="controls">
    <button type="button" :disabled="!slider.canPrev" @click="slider.prev()">
      Previous
    </button>
    <div class="dots">
      <button
        v-for="n in slider.pageCount"
        :key="n"
        type="button"
        :aria-label="n + ' of ' + slider.pageCount"
        :aria-current="slider.activePage === n - 1 ? 'page' : undefined"
        @click="slider.goTo(n - 1)"
      />
    </div>
    <button type="button" :disabled="!slider.canNext" @click="slider.next()">
      Next
    </button>
  </div>
</template>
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
