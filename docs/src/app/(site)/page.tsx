import { Hero } from '@/components/hero';
import { HomeContent } from '@/content/home';
import { description } from '@/lib/links';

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

      <HomeContent />
    </>
  );
}
