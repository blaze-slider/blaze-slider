'use client';

import {
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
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
function useHeightChange(content: ReactNode, animated: boolean) {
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
    if (!animated || reduced || !from || from === to) return;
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
    // Not again when only `animated` changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, reduced]);
  return box;
}

/** Some code to copy. `tabs` go in a row at the top. */
export function Code({
  tabs,
  animated = true,
  children,
}: {
  tabs?: ReactNode;
  animated?: boolean;
  children: ReactNode;
}) {
  const { code, copied, copy } = useCopy();
  const box = useHeightChange(children, animated);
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

/** The last tab picked for each legend, until the page is loaded again. */
const picks = new Map<string, { name: string; by: string }>();
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/**
 * Versions of the same code, with a tab for each. Picking one also picks it
 * everywhere else, so you only have to choose your framework once.
 */
export function CodeTabs({
  legend,
  versions,
}: {
  legend: string;
  versions: Record<string, ReactNode>;
}) {
  const box = useRef<HTMLDivElement>(null);
  /** Where this was in the window when a tab in it was picked. */
  const top = useRef<number>(null);
  const id = useId();
  const names = Object.keys(versions);
  const pick = useSyncExternalStore(
    subscribe,
    () => picks.get(legend),
    () => undefined
  );
  // Frameworks without components of their own use the JavaScript.
  const name =
    [pick?.name, pick && 'JavaScript'].find(
      (name) => name && names.includes(name)
    ) ?? names[0];

  // The code above this can get a new height too. Stay under the pointer.
  useLayoutEffect(() => {
    if (top.current === null) return;
    scrollBy({
      top: box.current!.getBoundingClientRect().top - top.current,
      behavior: 'instant',
    });
    top.current = null;
  }, [name]);

  function change(name: string) {
    top.current = box.current!.getBoundingClientRect().top;
    picks.set(legend, { name, by: id });
    listeners.forEach((listener) => listener());
  }

  return (
    <div ref={box}>
      <Code
        animated={pick?.by === id}
        tabs={
          <Tabs legend={legend} names={names} value={name} onChange={change} />
        }
      >
        {versions[name]}
      </Code>
    </div>
  );
}
