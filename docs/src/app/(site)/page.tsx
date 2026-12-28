import { Hero } from '@/components/hero';
import Content from '@/content/home.mdx';

export default function HomePage() {
  return (
    <>
      <div className="pt-14 min-[1120px]:pt-28">
        <div className="text-foreground relative flex text-5xl font-medium tracking-[-0.04em] sm:-ml-[0.07em]">
          <span
            aria-hidden
            className="text-foreground/25 absolute right-full -mr-0.5 font-mono sm:mr-1"
          >
            {`<`}
          </span>
          <h1>BlazeSlider</h1>
          <span
            aria-hidden
            className="text-foreground/25 font-mono tracking-[-0.15em] sm:ml-1"
          >
            {`/>`}
          </span>
        </div>
        <p className="mt-3 max-w-[33rem] text-pretty">
          An unstyled, lightweight carousel library built for speed. It loops
          infinitely, scrolls with momentum, renders on the server, and starts
          with zero layout shifts.
        </p>
      </div>

      <div className="mt-8">
        <Hero />
      </div>

      <Content />
    </>
  );
}
