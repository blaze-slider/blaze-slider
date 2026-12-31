import { Benchmark } from '@/components/benchmark';
import { Features } from '@/components/features';
import { Hero } from '@/components/hero';
import { Link } from '@/components/link';
import { Prose } from '@/components/prose';
import { description } from '@/lib/links';
import benchmark from '../../../../benchmark/results.json';

const features = [
  {
    title: 'High performance',
    description:
      'Optimized for minimal main thread blocking during page load. It initializes 12x faster than Slick and 4.5x faster than Swiper.',
  },
  {
    title: 'Zero layout shifts',
    description:
      'Slides and pagination are correctly placed even before any JavaScript runs, using CSS variables generated from the configuration.',
  },
  {
    title: 'Full SSR support',
    description:
      'Slides and pagination buttons are rendered directly in the HTML with final styles even before client side JavaScript is executed.',
  },
  {
    title: 'Works with or without a framework',
    description:
      'First class support for React, Vue, Svelte, Solid and APIs to use directly in JavaScript with no build setup.',
  },
  {
    title: 'Looping without cloning',
    description:
      'The loop works without creating copies, which rules out a whole class of bugs a lot of carousel libraries add.',
  },
  {
    title: 'Everything needed for great UX',
    description:
      'Momentum scrolling/dragging, pagination, autoplay - all with media query based configuration.',
  },
  {
    title: 'Light Weight',
    description: 'About 4 KB gzipped all-in, zero dependencies.',
  },
];

export default function HomePage() {
  return (
    <>
      <div className="pt-28">
        <div className="text-muted-foreground/50 relative mb-6 -ml-[0.07em] flex text-9xl font-light tracking-[-0.03em]">
          <h1>
            <span className="block"> Blaze </span>
            <span className="block"> Slider </span>
          </h1>
        </div>

        <p className="text-pretty">{description}</p>
      </div>

      <div className="my-12">
        <Hero />
      </div>

      {/*<div className="h-6" />*/}

      <Prose>
        <Features features={features} />

        <div className="h-6" />

        <h2 id="benchmark">Benchmark</h2>

        <p>
          Blaze Slider's initialization blocks the main thread for less time
          than any other carousel library with the same setup{' '}
          <Link href="https://github.com/blaze-slider/blaze-slider/tree/main/benchmark">
            See the benchmark
          </Link>
        </p>

        <div className="h-2" />

        <Benchmark results={benchmark.results[10]} />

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
