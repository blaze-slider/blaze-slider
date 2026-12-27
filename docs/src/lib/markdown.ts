import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { type DocsPage, pageFile } from './pages';

const read = (file: string) =>
  readFile(join(process.cwd(), 'content', file), 'utf8');

/** What Blaze Slider is, from the home page. */
export const getOverview = async () =>
  `# Blaze Slider\n\n${await read('home.mdx')}`;

/** The source of a page, for reading outside the site. */
export async function getMarkdown(page: DocsPage) {
  return `# ${page.title}\n\n${await read(`docs/${pageFile(page)}`)}`;
}

export interface Heading {
  id: string;
  title: string;
}

/** The sections of a page, with the ids that rehype-slug gives them. */
export async function getHeadings(page: DocsPage): Promise<Heading[]> {
  const source = await read(`docs/${pageFile(page)}`);
  return Array.from(source.matchAll(/^## (.+)$/gm), ([, title]) => ({
    id: title.toLowerCase().replaceAll(' ', '-'),
    title,
  }));
}
