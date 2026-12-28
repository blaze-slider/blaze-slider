'use client';

import {
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { animate, useReducedMotion } from 'motion/react';
import { slide, Tabs } from './tabs';

function useCopy(code: RefObject<HTMLElement | null>) {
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
  return { copied, copy };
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
    // The ref is already empty if this is called while the page changes.
    const element = box.current!;
    const observer = new ResizeObserver(() => {
      last.current = element.offsetHeight;
    });
    observer.observe(element);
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
    // oxlint-disable-next-line react/exhaustive-deps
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
  const code = useRef<HTMLPreElement>(null);
  const { copied, copy } = useCopy(code);
  const box = useHeightChange(children, animated);
  // Another tab starts at the left again.
  useLayoutEffect(() => {
    code.current!.scrollLeft = 0;
  }, [children]);
  return (
    <div className="bg-muted/70 overflow-clip rounded-xl has-[pre:focus-visible]:outline-2">
      {tabs && <div className="border-border/50 border-b p-2">{tabs}</div>}
      <div ref={box} className="relative overflow-clip">
        <pre
          ref={code}
          // The fades fit in the padding, so only code that goes on past an edge
          // is under them.
          className="text-foreground overflow-x-auto overscroll-x-contain mask-[linear-gradient(to_right,transparent,#000_1rem,#000_calc(100%-3rem),transparent)] py-3 font-mono text-[13px] leading-[1.6] outline-none [scrollbar-width:none]"
        >
          <code className="block w-max pr-14 pl-4">{children}</code>
        </pre>
        {/* As high as the first line, which fades out before the button. */}
        <div className="pointer-events-none absolute top-0 right-0 h-8 bg-[linear-gradient(to_left,color-mix(in_srgb,var(--color-muted)_70%,var(--color-background))_2.375rem,transparent)] pt-1.5 pr-1.5 pl-4.5">
          <button
            type="button"
            aria-label="Copy code"
            onClick={copy}
            className="text-subtle-foreground hover:bg-accent hover:text-foreground pointer-events-auto grid size-8 place-items-center rounded-lg transition-colors duration-150 focus-visible:outline-2"
          >
            <CopyIcon copied={copied} />
          </button>
        </div>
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
  /** `text` goes below the code. */
  versions: { name: string; code: ReactNode; text?: ReactNode }[];
}) {
  const box = useRef<HTMLDivElement>(null);
  /** Where this was in the window when a tab in it was picked. */
  const top = useRef<number>(null);
  const id = useId();
  const names = versions.map(({ name }) => name);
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

  const { code, text } = versions.find((version) => version.name === name)!;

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
        {code}
      </Code>
      {text && <div className="mt-4">{text}</div>}
    </div>
  );
}
