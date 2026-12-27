import { notFound } from 'next/navigation';
import { createOgImage } from '@/lib/og-image';
import { findPage, pages } from '@/lib/pages';

export const dynamic = 'force-static';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/og/docs/[...slug]'>
) {
  // The last part is `image.png`.
  const page = findPage((await params).slug.slice(0, -1));
  if (!page) notFound();
  return createOgImage(page.title, page.description);
}

export function generateStaticParams() {
  return pages.map(({ slug }) => ({
    slug: [...(slug ? slug.split('/') : []), 'image.png'],
  }));
}
