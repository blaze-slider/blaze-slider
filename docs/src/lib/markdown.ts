import 'server-only';
import {
  type ComponentProps,
  createElement,
  isValidElement,
  type ReactNode,
} from 'react';
import { Definition } from '@/components/definitions';
import { CodeBlock, Version, Versions } from '@/components/code-block';
import HomePage from '@/app/(site)/page';
import { type DocsPage, pageUrl } from './pages';

type Component = (props: object) => ReactNode;

/** Content as Markdown. Components have to work without hooks for this. */
function toMarkdown(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(toMarkdown).join('');
  if (typeof node === 'string' || typeof node === 'number') return `${node}`;
  if (
    !isValidElement<{
      href?: string;
      'aria-hidden'?: boolean;
      children?: ReactNode;
    }>(node)
  )
    return '';

  const { type, props } = node;
  if (props['aria-hidden']) return '';
  switch (type) {
    case CodeBlock: {
      const { lang = '', children } = props as ComponentProps<typeof CodeBlock>;
      return `\n\n\`\`\`${lang}\n${children.trim()}\n\`\`\``;
    }
    case Versions:
      return toMarkdown(props.children);
    case Version: {
      const { name, children } = props as ComponentProps<typeof Version>;
      return `\n\n**${name}**${toMarkdown(children)}`;
    }
    case Definition: {
      const definition = props as ComponentProps<typeof Definition>;
      const name = [definition.name, definition.type]
        .filter(Boolean)
        .join(': ');
      return `\n- \`${name}\`: ${toMarkdown(definition.children)}`;
    }
  }
  if (typeof type === 'function' && !props.href) {
    // A demo that runs in the browser has nothing to read.
    if ('$$typeof' in type) return '';
    return toMarkdown((type as Component)(props));
  }
  const text = toMarkdown(props.children);
  if (props.href) return `[${text}](${props.href})`;
  switch (type) {
    case 'h1':
      return `# ${text}`;
    case 'h2':
      return `\n\n## ${text}`;
    case 'h3':
      return `\n\n### ${text}`;
    case 'p':
    case 'ul':
    case 'dl':
    case 'table':
      return `\n\n${text.trim()}`;
    case 'li':
      return `\n- ${text}`;
    case 'strong':
      return `**${text}**`;
    case 'code':
      return `\`${text}\``;
    case 'thead':
      return `${text}\n|${' --- |'.repeat(text.split('|').length - 2)}`;
    case 'tr':
      return `\n|${text}`;
    case 'th':
    case 'td':
      return ` ${text.replaceAll('|', '\\|')} |`;
    default:
      return text;
  }
}

/** What Blaze Slider is, from the home page. */
export const getOverview = () => toMarkdown(createElement(HomePage));

/** A page of the docs, for reading outside the site. */
export async function getMarkdown(page: DocsPage) {
  const folder = pageUrl(page).slice(1);
  const { default: Page } = await import(`@/app/(site)/${folder}/page.tsx`);
  return `${toMarkdown(createElement(Page))}\n`;
}
