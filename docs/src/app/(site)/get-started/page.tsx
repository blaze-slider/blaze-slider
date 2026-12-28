import { CodeBlock, Version, Versions } from '@/components/code-block';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Link } from '@/components/link';
import { ExampleSlider } from '@/components/slider';

export const generateMetadata = docsMetadata('get-started');

export default function GetStarted() {
  return (
    <DocsArticle slug="get-started">
      <p>
        Blaze Slider works in React, Vue, Svelte, Solid, or{' '}
        <Link href="/javascript">without a framework</Link>.
      </p>

      <h2 id="install">Install</h2>

      <Versions legend="Package manager">
        <Version name="npm">
          <CodeBlock lang="bash">{`
npm i blaze-slider
`}</CodeBlock>
        </Version>
        <Version name="pnpm">
          <CodeBlock lang="bash">{`
pnpm add blaze-slider
`}</CodeBlock>
        </Version>
        <Version name="yarn">
          <CodeBlock lang="bash">{`
yarn add blaze-slider
`}</CodeBlock>
        </Version>
        <Version name="bun">
          <CodeBlock lang="bash">{`
bun add blaze-slider
`}</CodeBlock>
        </Version>
      </Versions>

      <h2 id="usage">Usage</h2>

      <Versions legend="Framework">
        <Version name="React">
          <CodeBlock lang="jsx">{`
import { BlazePagination, BlazeSlider, BlazeTrack } from 'blaze-slider/react';

export function Slider() {
  return (
    <BlazeSlider
      config={{
        all: { slidesToShow: 3 },
        '(max-width: 500px)': { slidesToShow: 1 },
      }}
    >
      <BlazeTrack>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
      </BlazeTrack>
      <BlazePagination />
    </BlazeSlider>
  );
}
`}</CodeBlock>
        </Version>
        <Version name="Vue">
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
        </Version>
        <Version name="Svelte">
          <CodeBlock lang="svelte">{`
<script>
  import { BlazePagination, BlazeSlider, BlazeTrack } from 'blaze-slider/svelte';
</script>

<BlazeSlider
  config={{
    all: { slidesToShow: 3 },
    '(max-width: 500px)': { slidesToShow: 1 },
  }}
>
  <BlazeTrack>
    <div>1</div>
    <div>2</div>
    <div>3</div>
    <div>4</div>
  </BlazeTrack>
  <BlazePagination />
</BlazeSlider>
`}</CodeBlock>
        </Version>
        <Version name="Solid">
          <CodeBlock lang="jsx">{`
import { BlazePagination, BlazeSlider, BlazeTrack } from 'blaze-slider/solid';

export function Slider() {
  return (
    <BlazeSlider
      config={{
        all: { slidesToShow: 3 },
        '(max-width: 500px)': { slidesToShow: 1 },
      }}
    >
      <BlazeTrack>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
      </BlazeTrack>
      <BlazePagination />
    </BlazeSlider>
  );
}
`}</CodeBlock>
        </Version>
        <Version name="JavaScript">
          <CodeBlock lang="js">{`
import BlazeSlider from 'blaze-slider';
import 'blaze-slider/dist/blaze.css';

new BlazeSlider(document.querySelector('.blaze-slider'), {
  all: { slidesToShow: 3 },
  '(max-width: 500px)': { slidesToShow: 1 },
});
`}</CodeBlock>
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
        See <Link href="/configuration">Configuration</Link> for all of the
        options, and how to set them for each media query.
      </p>
    </DocsArticle>
  );
}
