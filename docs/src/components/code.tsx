'use client';

import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { animate, useReducedMotion } from 'motion/react';
import { slide, Tabs } from './tabs';

function useCopy() {
  const code = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);
  async function copy() {
    await navigator.clipboard.writeText(code.current!.textContent);
    setCopied(true);
  }
  return { code, copied, copy };
}

function CopyIcon({ copied }: { copied: boolean }) {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="size-3.5 shrink-0 fill-none stroke-current stroke-[1.4]"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {copied ? (
          <path d="m3.5 8.5 3 3 6-7" />
        ) : (
          <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2m1-5h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z" />
        )}
      </svg>
      <span role="status" className="sr-only">
        {copied && 'Copied'}
      </span>
    </>
  );
}

/** Grows or shrinks an element to its new height when `content` changes. */
function useHeightChange(content: ReactNode) {
  const box = useRef<HTMLDivElement>(null);
  const last = useRef(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      last.current = box.current!.offsetHeight;
    });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const { style } = box.current!;
    // Only fixed while it moves, so it still follows the width of the window.
    style.height = 'auto';
    const from = last.current;
    const to = box.current!.offsetHeight;
    if (reduced || !from || from === to) return;
    style.height = `${from}px`;
    const animation = animate(from, to, {
      ...slide,
      onUpdate: (height) => {
        style.height = `${height}px`;
      },
      onComplete: () => {
        style.height = 'auto';
      },
    });
    return () => animation.stop();
  }, [content, reduced]);
  return box;
}

/** Some code to copy. `tabs` go in a row at the top. */
export function Code({
  tabs,
  children,
}: {
  tabs?: ReactNode;
  children: ReactNode;
}) {
  const { code, copied, copy } = useCopy();
  const box = useHeightChange(children);
  return (
    <div className="bg-muted overflow-clip rounded-xl">
      {tabs && <div className="border-b p-2">{tabs}</div>}
      <div ref={box} className="relative overflow-clip">
        <pre
          ref={code}
          className="text-foreground py-3 pr-12 pl-4 font-mono text-[13px] leading-[1.6] wrap-anywhere whitespace-pre-wrap"
        >
          <code>{children}</code>
        </pre>
        <button
          type="button"
          aria-label="Copy code"
          onClick={copy}
          className="text-subtle-foreground hover:bg-accent hover:text-foreground absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-lg transition-colors duration-150 focus-visible:outline-2"
        >
          <CopyIcon copied={copied} />
        </button>
      </div>
    </div>
  );
}

/** Versions of the same code, with a tab for each. */
export function CodeTabs({
  legend,
  versions,
}: {
  legend: string;
  versions: Record<string, ReactNode>;
}) {
  const names = Object.keys(versions);
  const [name, setName] = useState(names[0]);
  return (
    <Code
      tabs={
        <Tabs legend={legend} names={names} value={name} onChange={setName} />
      }
    >
      {versions[name]}
    </Code>
  );
}
