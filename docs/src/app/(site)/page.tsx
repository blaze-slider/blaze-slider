import { Benchmark } from '@/components/benchmark';
import { Hero } from '@/components/hero';
import { Link } from '@/components/link';
import { Prose } from '@/components/prose';
import { description } from '@/lib/links';
import benchmark from '../../../../benchmark/results.json';

const results = benchmark.results[10].filter(
  ({ library }) => library !== 'Keen'
);

export default function HomePage() {
  return (
    <>
      <div className="pt-28">
        <div className="text-foreground relative mb-[1.25rem] -ml-[0.07em] flex text-5xl font-medium tracking-[-0.04em]">
          <span
            aria-hidden
            className="absolute right-full mr-1 hidden font-mono opacity-20 sm:block"
          >
            {`<`}
          </span>
          <h1>BlazeSlider</h1>
          <span
            aria-hidden
            className="ml-1 hidden font-mono opacity-20 [font-feature-settings:'calt'_0] sm:block"
          >
            {`/>`}
          </span>
        </div>

        <p className="text-pretty">{description}</p>
      </div>

      {/*<div className="h-8" />*/}

      <div className="mt-[2rem] mb-[4rem]">
        <Hero />
      </div>

      {/*<div className="h-6" />*/}

      <Prose>
        <h2 id="features">Features</h2>

        <ul>
          <li>
            <strong>High performance:</strong> Optimized for minimal main thread
            blocking during page load. It initializes 12x faster than Slick and
            4.5x faster than Swiper.
          </li>
          <li>
            <strong>Zero layout shifts:</strong> slides and pagination are
            correctly placed even before any javascript runs using CSS variables
            generated from configuration
          </li>
          <li>
            <strong>Looping without cloning:</strong> the loop works without
            creating copies, which rules out a whole class of bugs a lot of
            carouse library adds
          </li>
          <li>
            <strong>Works in any framework or without it:</strong> First class
            support for React, Vue, Svelte, Solid and APIs to use directly in
            JavaScript with no build setup
          </li>
          <li>
            <strong>Full SSR support</strong> slides and pagination buttons are
            rendered directly in the HTML with final styles even before client
            side javascript is executed
          </li>
          <li>
            <strong>Everything needed for great UX:</strong> momentum
            scrolling/dragging, pagination, autoplay - all with media query
            based configuration
          </li>
          <li>
            <strong>Tiny:</strong> about 4 KB gzipped all-in, zero dependencies
          </li>
        </ul>

        <div className="h-2" />

        <h2 id="benchmark">Benchmark</h2>

        <p>
          Blaze Slider's initialization blocks the main thread for less time
          than any other carousel library with the same setup{' '}
          <Link href="https://github.com/blaze-slider/blaze-slider/tree/main/benchmark">
            See the benchmark
          </Link>
        </p>

        <div className="h-2" />

        <Benchmark results={results} />

        <div className="h-6" />

        <h2 id="you-might-not-need-a-carousel-library">
          You might not need a carousel library
        </h2>

        <p>
          If you only need a row of slides to swipe through, use{' '}
          <Link href="https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_snap">
            CSS scroll snap
          </Link>
          . It works in every modern browser without any JavaScript.
        </p>

        <p>Use a library when you also need any of these features:</p>

        <ul>
          <li>Infinite looping</li>
          <li>Autoplay</li>
          <li>Dragging with a mouse</li>
          <li>Synced Pagination buttons</li>
        </ul>
      </Prose>
    </>
  );
}
