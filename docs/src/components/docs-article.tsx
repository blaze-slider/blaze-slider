import type { Metadata, ResolvingMetadata } from 'next';
import {
  Children,
  type ComponentProps,
  isValidElement,
  type ReactNode,
} from 'react';
import { findPage, pageUrl } from '@/lib/pages';
import { Contents } from './contents';
import { Prose } from './prose';

/** The sections in the text of a page. */
const getHeadings = (children: ReactNode) =>
  Children.toArray(children).flatMap((node) =>
    isValidElement<ComponentProps<'h2'>>(node) && node.type === 'h2'
      ? { id: node.props.id!, title: node.props.children }
      : []
  );

/** A page of the docs. Its title comes from `pages.ts`, by its slug. */
export function DocsArticle({
  slug,
  children,
}: {
  slug: string;
  children: ReactNode;
}) {
  const page = findPage(slug)!;
  return (
    <>
      {page.contents && <Contents headings={getHeadings(children)} />}
      <article className="pt-28">
        <h1 className="text-foreground text-2xl font-medium tracking-[-0.02em]">
          {page.title}
        </h1>
        <Prose>{children}</Prose>
      </article>
    </>
  );
}

/** The `generateMetadata` of a page of the docs. */
export function docsMetadata(slug: string) {
  const page = findPage(slug)!;
  return async (
    _props: unknown,
    parent: ResolvingMetadata
  ): Promise<Metadata> => ({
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
  });
}
