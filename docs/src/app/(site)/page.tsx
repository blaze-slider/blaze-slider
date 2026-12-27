import Image from 'next/image';
import mark from '@/app/android-chrome-192x192.png';
import { CodeTabs } from '@/components/code';
import { Hero } from '@/components/hero';
import { Highlight } from '@/components/highlight';

const cdn = `<link
  rel="stylesheet"
  href="https://unpkg.com/blaze-slider@latest/dist/blaze.css"
/>
<script src="https://unpkg.com/blaze-slider@latest/dist/blaze-slider.min.js"></script>`;

const html = `<div class="blaze-slider">
  <div class="blaze-container">
    <div class="blaze-track-container">
      <div class="blaze-track">
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
      </div>
    </div>
  </div>
</div>`;

const script = `import BlazeSlider from 'blaze-slider';
import 'blaze-slider/dist/blaze.css';

new BlazeSlider(document.querySelector('.blaze-slider'), {
  all: { slidesToShow: 3 },
  '(max-width: 500px)': { slidesToShow: 1 },
});`;

const react = `import { useEffect, useRef } from 'react';
import BlazeSlider from 'blaze-slider';
import 'blaze-slider/dist/blaze.css';

export function Slider() {
  const ref = useRef(null);

  useEffect(() => {
    const slider = new BlazeSlider(ref.current, {
      all: { slidesToShow: 3 },
      '(max-width: 500px)': { slidesToShow: 1 },
    });
    return () => slider.destroy();
  }, []);

  return (
    <div className="blaze-slider" ref={ref}>
      <div className="blaze-container">
        <div className="blaze-track-container">
          <div className="blaze-track">
            <div>1</div>
            <div>2</div>
            <div>3</div>
            <div>4</div>
          </div>
        </div>
      </div>
    </div>
  );
}`;

const features = [
  [
    'Fast to start',
    'initializes 30x faster than Slick and 15x faster than Swiper.',
  ],
  [
    'Zero layout shifts',
    'CSS variables define the layout, so it’s the same before and after JavaScript runs.',
  ],
  [
    'Tiny',
    'about 2 KB gzipped, which is 19x smaller than Swiper and 5x smaller than Slick.',
  ],
  [
    'Everything built in',
    'touch, drag, autoplay, pagination, navigation and an infinite loop.',
  ],
  ['Responsive', 'each media query can have its own configuration.'],
  [
    'Any framework',
    'or none. A script tag in your HTML works too, with no build step.',
  ],
];

const heading = 'mb-3 leading-normal font-medium text-foreground';

export default function HomePage() {
  return (
    <>
      <div className="pt-14 min-[1120px]:pt-28">
        <Image src={mark} alt="" priority className="mb-5 size-10" />
        <h1 className="text-foreground text-3xl font-medium tracking-[-0.02em]">
          Blaze Slider
        </h1>
        <p className="mt-2 max-w-[33rem] text-pretty">
          A carousel for the web, built for speed. It starts faster than any
          other slider we’ve measured, never shifts your layout, and weighs
          about 2 KB.
        </p>
      </div>

      <div className="mt-6">
        <Hero />
      </div>

      <section className="mt-12">
        <h2 className={heading}>Install</h2>
        <CodeTabs
          legend="Package manager"
          versions={{
            npm: 'npm i blaze-slider',
            pnpm: 'pnpm add blaze-slider',
            Yarn: 'yarn add blaze-slider',
            Bun: 'bun add blaze-slider',
            CDN: <Highlight code={cdn} lang="html" />,
          }}
        />
      </section>

      <section className="mt-12">
        <h2 className={heading}>Usage</h2>
        <CodeTabs
          legend="Framework"
          versions={{
            JavaScript: (
              <>
                <Highlight code={script} lang="js" />
                {'\n\n'}
                <Highlight code={html} lang="html" />
              </>
            ),
            React: <Highlight code={react} lang="jsx" />,
          }}
        />
      </section>

      <section className="mt-12">
        <h2 className={heading}>Features</h2>
        <ul className="marker:text-subtle-foreground flex max-w-[33rem] list-disc flex-col gap-1.5 pl-4">
          {features.map(([about, text]) => (
            <li key={about} className="text-pretty">
              <strong className="text-foreground font-medium">{about}:</strong>{' '}
              {text}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
