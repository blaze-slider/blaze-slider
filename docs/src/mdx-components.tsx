import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { Code } from './components/code';
import { Highlight } from './components/highlight';
import { ExampleSlider, LayoutShiftDemo } from './components/slider';
import { linkStyle } from './lib/links';

const measure = 'max-w-[33rem] text-pretty';
const cell = 'border-b-[0.5px] py-2 pr-3 text-left align-top last:pr-0';

function Anchor({ href = '', children }: ComponentProps<'a'>) {
  return href.startsWith('http') ? (
    <a href={href} target="_blank" rel="noopener" className={linkStyle}>
      {children}
    </a>
  ) : (
    <Link href={href} className={linkStyle}>
      {children}
    </Link>
  );
}

type Highlighted = ComponentProps<typeof Highlight>;

function CodeBlock({ children }: { children?: ReactNode }) {
  const { className, children: code } = (
    children as ReactElement<{ className?: string; children: string }>
  ).props;
  const lang = (className?.replace('language-', '') ??
    'text') as Highlighted['lang'];
  return (
    <div className="my-4">
      <Code>
        <Highlight code={code.trimEnd()} lang={lang} />
      </Code>
    </div>
  );
}

function Callout({ type, children }: { type?: 'warn'; children: ReactNode }) {
  return (
    <div className={`my-4 ${measure} [&>p]:inline`}>
      <strong className="text-foreground font-medium">
        {type === 'warn' ? 'Important:' : 'Note:'}
      </strong>{' '}
      {children}
    </div>
  );
}

const components = {
  h2: ({ children, id }) => (
    <h2
      id={id}
      className="text-foreground mt-10 mb-3 text-base leading-6 font-medium tracking-[-0.01em]"
    >
      {children}
    </h2>
  ),
  h3: ({ children, id }) => (
    <h3
      id={id}
      className="text-foreground mt-7 mb-2 text-sm leading-6 font-medium"
    >
      {children}
    </h3>
  ),
  p: ({ children }) => <p className={`my-4 ${measure}`}>{children}</p>,
  a: Anchor,
  ul: ({ children }) => (
    <ul
      className={`marker:text-subtle-foreground my-4 flex list-disc flex-col gap-1.5 pl-4 ${measure}`}
    >
      {children}
    </ul>
  ),
  strong: ({ children }) => (
    <strong className="text-foreground font-medium">{children}</strong>
  ),
  pre: CodeBlock,
  code: ({ children }) => (
    <code className="bg-accent text-foreground rounded-md box-decoration-clone px-1.5 py-0.5 font-mono text-[0.875em]">
      {children}
    </code>
  ),
  table: ({ children }) => (
    <table className="my-4 w-full text-[13px] leading-[1.6] tabular-nums [&_td:first-child_code]:whitespace-nowrap [&_td:not(:first-child)]:wrap-anywhere">
      {children}
    </table>
  ),
  th: ({ children }) => (
    <th scope="col" className={`${cell} text-foreground font-medium`}>
      {children}
    </th>
  ),
  td: ({ children }) => <td className={cell}>{children}</td>,
  Callout,
  ExampleSlider,
  LayoutShiftDemo,
} satisfies MDXComponents;

export function useMDXComponents(): MDXComponents {
  return components;
}
