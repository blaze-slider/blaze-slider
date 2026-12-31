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
      'The framework components use CSS generated from your configuration to position slides before JavaScript runs.',
  },
  {
    title: 'Full SSR support',
    description:
      'Render slides and your own navigation controls on the server using the initial page count.',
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
      'Momentum scrolling, dragging, custom controls and autoplay with responsive configuration.',
  },
  {
    title: 'Light Weight',
    description: 'About 5 KB gzipped all-in, zero dependencies.',
  },
];

export default function HomePage() {
  return (
    <>
      <div className="pt-28">
        <div className="text-muted-foreground/50 relative mb-6 -ml-[0.07em] flex text-9xl leading-[0.9] font-light tracking-[-0.03em]">
          <h1>
            <span className="block"> Blaze </span>
            <span className="block"> Slider </span>
          </h1>
        </div>

        <p className="text-pretty">{description}</p>
      </div>

      <div className="mt-12 mb-24">
        <Hero />
      </div>

      <Prose>
        <Features features={features} />

        <hr className="my-16" />

        <h2 id="benchmark">Benchmark</h2>

        <p>
          Blaze Slider's initialization blocks the main thread for less time
          than any other carousel library with the same setup{' '}
          <Link href="https://github.com/blaze-slider/blaze-slider/tree/main/benchmark">
            See the benchmark
          </Link>
        </p>

        <Benchmark results={benchmark.results[10]} />

        <hr className="my-16" />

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
          <li>Custom controls that follow the active page</li>
        </ul>
      </Prose>
    </>
  );
}
