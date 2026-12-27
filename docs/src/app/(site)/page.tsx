import Image from 'next/image';
import Link from 'next/link';
import mark from '@/app/android-chrome-192x192.png';
import { Hero } from '@/components/hero';
import Content from '@/content/home.mdx';
import { linkStyle } from '@/lib/links';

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
          about 2 KB.{' '}
          <Link href="/docs" className={linkStyle}>
            Get started
          </Link>
        </p>
      </div>

      <div className="mt-6">
        <Hero />
      </div>

      <Content />
    </>
  );
}
