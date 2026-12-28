import type { ReactNode } from 'react';

/**
 * Styles the plain tags in it, like `<h2>`, `<p>` and `<ul>`, so that content
 * reads like Markdown and needs no classes. The styles are in `prose.css`, and a
 * class on a tag overrides them.
 */
export function Prose({ children }: { children: ReactNode }) {
  return <div className="prose">{children}</div>;
}
