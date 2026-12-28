import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import {
  Children,
  type ComponentProps,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Benchmark } from './components/benchmark';
import { Code, CodeTabs } from './components/code';
import { Highlight } from './components/highlight';
import { LayoutShiftDemo } from './components/layout-shift-demo';
import { ExampleSlider } from './components/slider';
import { linkStyle } from './lib/links';

const measure = 'max-w-[33rem] text-pretty';
const cell =
  'border-b-[0.5px] py-2 pr-3 text-left align-top last:pr-0 sm:first:pr-10';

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

/** The code in the `<code>` that MDX puts inside every `<pre>`. */
function highlightBlock(code: ReactNode) {
  const { className, children } = (
    code as ReactElement<{ className?: string; children: string }>
  ).props;
  const lang = (className?.replace('language-', '') ??
    'text') as Highlighted['lang'];
  return <Highlight code={children.trimEnd()} lang={lang} />;
}

function CodeBlock({ children }: { children?: ReactNode }) {
  return (
    <div className="mt-8 mb-4">
      <Code>{highlightBlock(children)}</Code>
    </div>
  );
}

type Element = ReactElement<{ name: string; children: ReactNode }>;
const elements = (children: ReactNode) =>
  Children.toArray(children).filter((child): child is Element =>
    isValidElement(child)
  );

/** One tab in `Versions`, with a code block or several. */
function Version({ children }: { name: string; children: ReactNode }) {
  return children;
}

/** Versions of the same code, with a tab for each. */
function Versions({
  legend,
  children,
}: {
  legend: string;
  children: ReactNode;
}) {
  const versions = elements(children).map(({ props }) => [
    props.name,
    elements(props.children).map((block, index) => (
      <Fragment key={index}>
        {index > 0 && '\n\n'}
        {highlightBlock(block.props.children)}
      </Fragment>
    )),
  ]);
  return (
    <div className="mt-8 mb-4">
      <CodeTabs legend={legend} versions={Object.fromEntries(versions)} />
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

/** Things like components and props, with a description under each name. */
function Definitions({ children }: { children: ReactNode }) {
  return <dl className="my-4 text-sm leading-[1.6]">{children}</dl>;
}

function Definition({
  name,
  type,
  children,
}: {
  name: string;
  type?: string;
  children: ReactNode;
}) {
  return (
    <div className="border-b-[0.5px] py-3 first:pt-0 last:border-b-0 last:pb-0">
      <dt className="flex flex-wrap gap-x-2 font-mono text-[13px]">
        <span className="text-foreground">{name}</span>
        {type && <span className="text-subtle-foreground">{type}</span>}
      </dt>
      <dd className={`mt-1 ${measure} [&>p]:my-0`}>{children}</dd>
    </div>
  );
}

/** A line beside the title of a section with `Definitions`, and more space below. */
const titleLine =
  'has-[+dl,+p+dl]:mb-6 has-[+dl,+p+dl]:flex has-[+dl,+p+dl]:items-center has-[+dl,+p+dl]:gap-3 has-[+dl,+p+dl]:after:flex-1 has-[+dl,+p+dl]:after:border-t-[0.5px] has-[+dl,+p+dl]:after:border-border';

const components = {
  h2: ({ children, id }) => (
    <h2
      id={id}
      className={`text-foreground mt-16 mb-3 text-base leading-6 font-medium tracking-[-0.01em] ${titleLine}`}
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
  hr: () => <hr className="mt-10 border-t-[0.5px]" />,
  p: ({ children }) => <p className={`my-3 ${measure}`}>{children}</p>,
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
    <table className="my-4 w-full text-sm leading-[1.6] tabular-nums [&_td_code]:text-[13px] [&_td:first-child_code]:whitespace-nowrap [&_td:not(:first-child)]:wrap-anywhere">
      {children}
    </table>
  ),
  th: ({ children }) => (
    <th scope="col" className={`${cell} text-muted-foreground font-medium`}>
      {children}
    </th>
  ),
  td: ({ children }) => <td className={cell}>{children}</td>,
  Benchmark,
  Callout,
  Definition,
  Definitions,
  ExampleSlider,
  LayoutShiftDemo,
  Version,
  Versions,
} satisfies MDXComponents;

export function useMDXComponents(): MDXComponents {
  return components;
}
