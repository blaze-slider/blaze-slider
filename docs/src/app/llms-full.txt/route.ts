import { getMarkdown, getOverview } from '@/lib/markdown';
import { pages } from '@/lib/pages';

export const dynamic = 'force-static';

export async function GET() {
  const texts = await Promise.all([getOverview(), ...pages.map(getMarkdown)]);
  return new Response(texts.join('\n\n'));
}
