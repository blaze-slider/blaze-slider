import { playground, repo, siteUrl } from '@/lib/links';
import { groups, pageUrl } from '@/lib/pages';

export const dynamic = 'force-static';

/** An index of the docs for language models. See https://llmstxt.org. */
export function GET() {
  const sections = groups.map(({ label, pages }) => {
    const links = pages.map(
      (page) =>
        `- [${page.title}](${siteUrl}${pageUrl(page)}.mdx): ${page.description}`
    );
    return `## ${label}\n\n${links.join('\n')}`;
  });

  return new Response(`# Blaze Slider

> A fast, lightweight carousel library for the web, with zero layout shifts. Works in React, Vue, Svelte, Solid, or without a framework.

${sections.join('\n\n')}

## Optional

- [All of the docs in one file](${siteUrl}/llms-full.txt)
- [Playground](${playground})
- [Source code](${repo})
`);
}
