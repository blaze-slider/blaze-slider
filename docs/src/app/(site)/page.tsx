import { Hero } from '@/components/hero';
import Content from '@/content/home.mdx';

export default function HomePage() {
  return (
    <>
      <div className="pt-14 min-[1120px]:pt-28">
        <h1 className="text-foreground text-4xl font-medium tracking-[-0.025em]">
          Blaze Slider
        </h1>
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
