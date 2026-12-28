import 'server-only';
import {
  Children,
  type ComponentProps,
  createElement,
  isValidElement,
  type ReactNode,
} from 'react';
import { Definition } from '@/components/definitions';
import { CodeBlock, Version, Versions } from '@/components/code-block';
import { HomeContent } from '@/content/home';
import { getContent } from './content';
import type { DocsPage } from './pages';

type Component = (props: object) => ReactNode;

/** Content as Markdown. Components have to work without hooks for this. */
function toMarkdown(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(toMarkdown).join('');
  if (typeof node === 'string' || typeof node === 'number') return `${node}`;
  if (!isValidElement<{ href?: string; children?: ReactNode }>(node)) return '';

  const { type, props } = node;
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
export const getOverview = () => `# Blaze Slider${toMarkdown(HomeContent())}`;

/** A page, for reading outside the site. */
export async function getMarkdown(page: DocsPage) {
  const content = toMarkdown(createElement(await getContent(page)));
  return `# ${page.title}${content}\n`;
}

export interface Heading {
  id: string;
  title: string;
}

/** The sections of a page. */
export async function getHeadings(page: DocsPage): Promise<Heading[]> {
  const Content = (await getContent(page)) as Component;
  const prose = Content({});
  if (!isValidElement<{ children: ReactNode }>(prose)) return [];
  return Children.toArray(prose.props.children).flatMap((node) =>
    isValidElement<ComponentProps<'h2'>>(node) && node.type === 'h2'
      ? { id: node.props.id!, title: toMarkdown(node.props.children) }
      : []
  );
}
