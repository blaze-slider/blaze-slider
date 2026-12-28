import 'server-only';
import type { ComponentType } from 'react';
import type { DocsPage } from './pages';

/** The component with the text of a page, from `content/docs`. */
export async function getContent({ slug }: DocsPage) {
  const content = await import(`@/content/docs/${slug || 'index'}.tsx`);
  return content.default as ComponentType;
}
