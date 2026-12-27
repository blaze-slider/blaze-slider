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
