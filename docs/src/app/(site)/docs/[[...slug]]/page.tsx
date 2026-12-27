import type { Metadata, ResolvingMetadata } from 'next';
import { notFound } from 'next/navigation';
import { Contents } from '@/components/contents';
import { getHeadings } from '@/lib/markdown';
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
  const { default: Content } = await import(
    `@/content/docs/${pageFile(page).replace('.mdx', '')}.mdx`
  );

  return (
    <>
      {page.contents && <Contents headings={await getHeadings(page)} />}
      <article className="pt-14 min-[1120px]:pt-28">
        <h1 className="text-foreground text-xl leading-6 font-medium tracking-[-0.01em]">
          {page.title}
        </h1>
        <Content />
      </article>
    </>
  );
}
