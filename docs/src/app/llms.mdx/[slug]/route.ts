import { notFound } from 'next/navigation';
import { getMarkdown } from '@/lib/markdown';
import { findPage, pages } from '@/lib/pages';

export const dynamic = 'force-static';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/llms.mdx/[slug]'>
) {
  const { slug } = await params;
  const page = findPage(slug);
  if (!page) notFound();
  return new Response(await getMarkdown(page), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}

export function generateStaticParams() {
  return pages.map(({ slug }) => ({ slug }));
}
