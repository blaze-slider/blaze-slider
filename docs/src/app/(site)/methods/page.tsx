import { Link } from '@/components/link';
import { CodeBlock, Version, Versions } from '@/components/code-block';
import { DocsArticle, docsMetadata } from '@/components/docs-article';

export const generateMetadata = docsMetadata('methods');

export default function MethodsPage() {
  return (
    <DocsArticle slug="methods">
      <p>
        Programmatically control the slider with these methods. They're the same
        in every framework, but each one has its own way to access them:
      </p>

      <Versions legend="Framework">
        <Version name="React">
          <CodeBlock lang="jsx">{`
'use client';

import { Children, useRef } from 'react';
import {
  BlazeSlider,
  BlazeTrack,
} from 'blaze-slider/react';

export function Example({ children }) {
  const slider = useRef(null);

  return (
    <>
      <BlazeSlider slides={Children.count(children)} ref={slider}>
        <BlazeTrack>{children}</BlazeTrack>
      </BlazeSlider>
      <button onClick={() => slider.current?.next()}>Next</button>
    </>
  );
}
`}</CodeBlock>
          <p>
            The <code>ref</code> is the slider itself, and not its element. That
            one is in <code>slider.current.el</code>. In TypeScript, its type is
            the default export of <code>blaze-slider</code>.
          </p>
        </Version>
        <Version name="Vue">
          <CodeBlock lang="vue">{`
<script setup>
  import { useTemplateRef } from 'vue';
  import {
    BlazeSlider,
    BlazeTrack,
  } from 'blaze-slider/vue';

  defineProps({ slides: Number });
  const slider = useTemplateRef('slider');
</script>

<template>
  <BlazeSlider :slides="slides" ref="slider">
    <BlazeTrack><slot /></BlazeTrack>
  </BlazeSlider>
  <button @click="slider.next()">Next</button>
</template>
`}</CodeBlock>
          <p>
            In a script, call the methods on <code>slider.value</code>. The
            slider itself is in <code>slider.value.slider</code>.
          </p>
        </Version>
        <Version name="Svelte">
          <CodeBlock lang="svelte">{`
<script>
  import {
    BlazeSlider,
    BlazeTrack,
  } from 'blaze-slider/svelte';

  let { children, slides } = $props();
  let slider;
</script>

<BlazeSlider {slides} bind:this={slider}>
  <BlazeTrack>{@render children()}</BlazeTrack>
</BlazeSlider>
<button onclick={() => slider.next()}>Next</button>
`}</CodeBlock>
          <p>
            <code>bind:this</code> gives you the methods.{' '}
            <code>slider.getSlider()</code> returns the slider itself.
          </p>
        </Version>
        <Version name="Solid">
          <CodeBlock lang="jsx">{`
import {
  BlazeSlider,
  BlazeTrack,
} from 'blaze-slider/solid';

export function Example(props) {
  let slider;

  return (
    <>
      <BlazeSlider slides={props.slides} ref={slider}>
        <BlazeTrack>{props.children}</BlazeTrack>
      </BlazeSlider>
      <button onClick={() => slider.next()}>Next</button>
    </>
  );
}
`}</CodeBlock>
          <p>
            The slider is there from <code>onSettled</code> on.
          </p>
        </Version>
        <Version name="JavaScript">
          <CodeBlock lang="js">{`
import BlazeSlider from 'blaze-slider';
import 'blaze-slider/dist/blaze.css';

const slider = new BlazeSlider(document.querySelector('.blaze-slider'));
const button = document.querySelector('.next');

button.addEventListener('click', () => slider.next());
`}</CodeBlock>
        </Version>
      </Versions>

      <h2 id="next-and-prev">next and prev</h2>

      <p>
        Go to the next or previous page. Pass a number to go that many pages
        ahead or back.
      </p>

      <CodeBlock lang="js">{`
slider.next();
slider.prev(2);
`}</CodeBlock>

      <h2 id="goto">goTo</h2>
      <p>
        Jump to a zero-based page index. When looping, Blaze takes the shorter
        route. For example, the third page is <code>slider.goTo(2)</code>.
      </p>

      <h2 id="subscribe">subscribe and getSnapshot</h2>
      <p>
        Read <code>slider.getSnapshot()</code> on the slider instance or call{' '}
        <code>slider.subscribe(listener)</code> for the initial state and each
        change. See <Link href="/javascript#controls">custom controls</Link> for
        the available state and actions. Inside a framework component, use{' '}
        <code>useBlazeSlider()</code>.
      </p>

      <h2 id="stopautoplay">stopAutoplay</h2>

      <p>Stops the slider from moving by itself.</p>

      <CodeBlock lang="js">{`
slider.stopAutoplay();
`}</CodeBlock>

      <h2 id="update-refresh-and-destroy">update, refresh and destroy</h2>

      <p>
        You only need these without a framework. The components for React, Vue,
        Svelte and Solid do all of this by themselves.
      </p>

      <CodeBlock lang="js">{`
slider.update({ all: { slidesToShow: 2 } });
slider.refresh();
slider.destroy();
`}</CodeBlock>

      <table>
        <thead>
          <tr>
            <th>Method</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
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
    </DocsArticle>
  );
}
