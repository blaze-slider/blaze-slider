import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { type DocsPage, pageFile } from './pages';

/** The source of a page, for reading outside the site. */
export async function getMarkdown(page: DocsPage) {
  const path = join(process.cwd(), 'content/docs', pageFile(page));
  return `# ${page.title}\n\n${await readFile(path, 'utf8')}`;
}
