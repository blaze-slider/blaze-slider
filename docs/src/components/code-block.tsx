import {
  Children,
  type ComponentProps,
  Fragment,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Code, CodeTabs } from './code';
import { Highlight } from './highlight';

type CodeBlockProps = {
  lang?: ComponentProps<typeof Highlight>['lang'];
  /** In a template literal. Blank lines around it are left out. */
  children: string;
};

const highlight = ({ lang = 'text', children }: CodeBlockProps) => (
  <Highlight code={children.trim()} lang={lang} />
);

export function CodeBlock(props: CodeBlockProps) {
  return (
    <div className="mt-8 mb-4">
      <Code>{highlight(props)}</Code>
    </div>
  );
}

type VersionProps = {
  name: string;
  /** A `CodeBlock`, or several. */
  children: ReactNode;
};

/** One tab in `Versions`. */
export function Version({ children }: VersionProps) {
  return children;
}

/** Versions of the same code, with a tab for each. */
export function Versions({
  legend,
  children,
}: {
  legend: string;
  children: ReactElement<VersionProps>[];
}) {
  const versions = children.map(({ props }) => {
    const blocks = Children.toArray(
      props.children
    ) as ReactElement<CodeBlockProps>[];
    return [
      props.name,
      blocks.map((block, index) => (
        <Fragment key={index}>
          {index > 0 && '\n\n'}
          {highlight(block.props)}
        </Fragment>
      )),
    ];
  });
  return (
    <div className="mt-8 mb-4">
      <CodeTabs legend={legend} versions={Object.fromEntries(versions)} />
    </div>
  );
}
