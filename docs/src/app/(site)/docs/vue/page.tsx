import { CodeBlock } from '@/components/code-block';
import { Definition, Definitions } from '@/components/definitions';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Link } from '@/components/link';
import { ExampleSlider } from '@/components/slider';

export const generateMetadata = docsMetadata('vue');

export default function VuePage() {
  return (
    <DocsArticle slug="vue">
      <p>
        Import the components from <code>blaze-slider/vue</code> and put your
        slides inside <code>BlazeTrack</code>.
      </p>

      <CodeBlock lang="vue">{`
<script setup>
  import { BlazePagination, BlazeSlider, BlazeTrack } from 'blaze-slider/vue';
</script>

<template>
  <BlazeSlider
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
    <BlazePagination />
  </BlazeSlider>
</template>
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

      <h2 id="props-and-events">Props and events</h2>

      <p>
        <code>BlazeSlider</code> has these:
      </p>

      <Definitions>
        <Definition name=":config" type="BlazeConfig">
          The options, by media query. See{' '}
          <Link href="/docs#configuration">Configuration</Link>.
        </Definition>
        <Definition
          name="@slide"
          type="(pageIndex, firstSlideIndex, lastSlideIndex) => void"
        >
          Emitted after every slide change.
        </Definition>
        <Definition name="ref" type="BlazeSliderExposed">
          Has <code>next()</code>, <code>prev()</code> and{' '}
          <code>stopAutoplay()</code>, and the slider itself.
        </Definition>
      </Definitions>

      <h2 id="server-rendering">Server rendering</h2>

      <p>
        The HTML from the server already looks like the slider that's about to
        start, on every screen size. There's nothing to set up for it, in Nuxt
        or anywhere else.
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
          All the slides are in a single component, like{' '}
          <code>{'<BlazeTrack><Slides /></BlazeTrack>'}</code>.
        </li>
      </ul>

      <p>
        Then tell it with <code>slides</code>. Without it, the pagination
        buttons show up when the slider starts.
      </p>

      <CodeBlock lang="vue-html">{`
<BlazeSlider>
  <BlazePagination :slides="photos.length" />
  <BlazeTrack>
    <img v-for="photo in photos" :key="photo.id" :src="photo.url" :alt="photo.alt" />
  </BlazeTrack>
</BlazeSlider>
`}</CodeBlock>

      <h2 id="methods-and-events">Methods and events</h2>

      <CodeBlock lang="vue">{`
<script setup>
  import { ref, useTemplateRef } from 'vue';
  import { BlazeSlider, BlazeTrack } from 'blaze-slider/vue';

  const slider = useTemplateRef('slider');
  const page = ref(0);
</script>

<template>
  <BlazeSlider ref="slider" @slide="(newPage) => (page = newPage)">
    <BlazeTrack><slot /></BlazeTrack>
  </BlazeSlider>
  <button @click="slider.next()">Next</button>
  <p>Page {{ page + 1 }}</p>
</template>
`}</CodeBlock>

      <p>
        The <code>ref</code> has these methods. In a script, call them on{' '}
        <code>slider.value</code>.
      </p>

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
        The slider itself is in <code>slider.value.slider</code>.
      </p>

      <p>
        <code>@slide</code> is called with these, in this order:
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

      <h2 id="scoped-styles">Scoped styles</h2>

      <p>
        The slider makes the pagination buttons, so scoped styles don't reach
        them by themselves. Use <code>:deep()</code>:
      </p>

      <CodeBlock lang="css">{`
.blaze-slider :deep(.blaze-pagination button) {
  border-radius: 50%;
}
`}</CodeBlock>

      <p>
        The same goes for a class that you put on <code>BlazeTrack</code>.
      </p>
    </DocsArticle>
  );
}
