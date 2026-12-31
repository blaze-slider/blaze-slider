import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CodeBlock } from '@/components/code-block';
import { configurationCode } from '../configuration-code';
import { cases } from '../cases';
import { Preview } from './preview';

export const dynamicParams = false;

export function generateStaticParams() {
  return cases.map(({ slug }) => ({ effect: slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/test/[effect]'>) {
  const { effect } = await params;
  const test = cases.find((item) => item.slug === effect);
  return { title: test?.title };
}

export default async function TestPage({
  params,
}: PageProps<'/test/[effect]'>) {
  const { effect } = await params;
  const index = cases.findIndex((item) => item.slug === effect);
  if (index === -1) notFound();
  const current = cases[index];
  const previous = cases[(index + cases.length - 1) % cases.length];
  const next = cases[(index + 1) % cases.length];

  // Plain anchors deliberately exercise the server HTML on every navigation.
  return (
    <>
      <nav
        className="flex items-center justify-between"
        aria-label="Page load tests"
      >
        <Link
          prefetch={false}
          className="hover:text-foreground py-2"
          href="/test"
        >
          ← All tests
        </Link>
        <span className="font-mono text-xs tabular-nums">
          {index + 1} / {cases.length}
        </span>
      </nav>
      <h1 className="text-foreground mt-6 text-2xl leading-8 font-medium tracking-tight">
        {current.title}
      </h1>
      <Preview slug={effect} />
      <p className="mt-3 text-pretty">{current.description}</p>
      <CodeBlock lang="js">{configurationCode(current.config)}</CodeBlock>
      <nav
        aria-label="Compare effects"
        className="text-foreground mt-6 flex items-center justify-between border-t pt-3"
      >
        <a className="py-2 hover:underline" href={`/test/${previous.slug}`}>
          ← Previous
        </a>
        <a
          className="bg-muted hover:bg-accent rounded-lg px-4 py-2 font-medium"
          href={`/test/${current.slug}`}
        >
          Reload
        </a>
        <a className="py-2 hover:underline" href={`/test/${next.slug}`}>
          Next →
        </a>
      </nav>
    </>
  );
}
