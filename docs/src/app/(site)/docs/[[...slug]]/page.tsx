import type { Metadata, ResolvingMetadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { linkStyle, repo } from '@/lib/links';
import { findPage, pageFile, pages, pageUrl } from '@/lib/pages';

export const dynamicParams = false;

export function generateStaticParams() {
  return pages.map(({ slug }) => ({ slug: slug ? slug.split('/') : [] }));
}

async function getPage({ params }: PageProps<'/docs/[[...slug]]'>) {
  return findPage((await params).slug) ?? notFound();
}

export async function generateMetadata(
  props: PageProps<'/docs/[[...slug]]'>,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const page = await getPage(props);
  return {
    title: page.title,
    description: page.description,
    alternates: { types: { 'text/markdown': `${pageUrl(page)}.mdx` } },
    openGraph: {
      type: 'article',
      siteName: 'Blaze Slider',
      title: page.title,
      description: page.description,
      url: pageUrl(page),
      images: (await parent).openGraph?.images,
    },
  };
}

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const page = await getPage(props);
  const file = pageFile(page);
  const { default: Content } = await import(
    `@/content/docs/${file.replace('.mdx', '')}.mdx`
  );
  const index = pages.indexOf(page);
  const previous = pages[index - 1];
  const next = pages[index + 1];

  return (
    <>
      <article className="pt-14 min-[1120px]:pt-28">
        <h1 className="text-foreground text-xl leading-6 font-medium tracking-[-0.01em]">
          {page.title}
        </h1>
        <Content />
      </article>

      <p className="text-subtle-foreground mt-12 flex gap-4 text-[13px]">
        <a href={`${pageUrl(page)}.mdx`} className={linkStyle}>
          View as Markdown
        </a>
        <a
          href={`${repo}/blob/main/docs/content/docs/${file}`}
          target="_blank"
          rel="noopener"
          className={linkStyle}
        >
          View on GitHub
        </a>
      </p>

      <nav
        aria-label="Previous and next page"
        className="mt-4 flex justify-between gap-6 border-t-[0.5px] pt-4 text-sm"
      >
        {previous && <Step to={previous} label="Previous" />}
        {next && <Step to={next} label="Next" />}
      </nav>
    </>
  );
}

function Step({
  to,
  label,
}: {
  to: (typeof pages)[number];
  label: 'Previous' | 'Next';
}) {
  return (
    <Link
      href={pageUrl(to)}
      className="text-subtle-foreground min-w-0 rounded-sm wrap-anywhere outline-offset-4 last:ml-auto last:text-right focus-visible:outline-2"
    >
      <span className="block text-[13px]">{label}</span>
      <span className="text-foreground font-medium">{to.title}</span>
    </Link>
  );
}
