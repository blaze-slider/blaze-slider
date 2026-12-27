'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { playground, repo } from '@/lib/links';
import { groups, pageUrl } from '@/lib/pages';

const item =
  'block py-1 text-sm leading-normal text-subtle-foreground outline-offset-2 transition-colors duration-150 hover:text-foreground focus-visible:outline-2 aria-[current]:font-medium aria-[current]:text-foreground max-[1119px]:py-2';

function Links({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const link = (href: string, title: string) => (
    <Link
      href={href}
      aria-current={pathname === href ? 'page' : undefined}
      onClick={onNavigate}
      className={item}
    >
      {title}
    </Link>
  );
  return (
    <>
      {link('/', 'Home')}
      {groups.map(({ label, pages }) => (
        <ul key={label} aria-label={label} className="mt-4">
          {pages.map((page) => (
            <li key={page.slug}>{link(pageUrl(page), page.title)}</li>
          ))}
        </ul>
      ))}
      <ul aria-label="Elsewhere" className="mt-4">
        <li>
          <a href={playground} target="_blank" rel="noopener" className={item}>
            Playground
          </a>
        </li>
        <li>
          <a href={repo} target="_blank" rel="noopener" className={item}>
            GitHub
          </a>
        </li>
      </ul>
    </>
  );
}

/** Links to everything: beside the column, or folded away above it. */
export function Sidebar() {
  const [open, setOpen] = useState(false);
  const beside = useRef<HTMLElement>(null);
  const pathname = usePathname();

  // The list can be taller than the window.
  useEffect(() => {
    const nav = beside.current!;
    const link = nav.querySelector<HTMLElement>('[aria-current]');
    if (!link) return;
    const { bottom } = link.getBoundingClientRect();
    const hidden = bottom - (nav.clientHeight - 64);
    if (hidden > 0) nav.scrollTop += hidden;
  }, [pathname]);

  return (
    <>
      <nav
        ref={beside}
        aria-label="Pages"
        className="fixed top-0 bottom-0 left-[max(4rem,50%-39rem)] w-48 overflow-y-auto mask-[linear-gradient(#000_calc(100%-4rem),transparent)] pt-28 pb-16 max-[1119px]:hidden"
      >
        <Links />
      </nav>
      <nav
        aria-label="Pages"
        className="relative z-10 mx-auto w-full max-w-[623px] px-6 pt-3 min-[1120px]:hidden"
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls="folded-pages"
          onClick={() => setOpen(!open)}
          className="group text-foreground flex w-full items-center justify-between border-b-[0.5px] py-3 font-medium outline-offset-2 focus-visible:outline-2"
        >
          Menu
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="stroke-subtle-foreground size-5 fill-none stroke-[1.5] duration-200 ease-out group-aria-expanded:rotate-180 motion-safe:transition-transform"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 8 5 5 5-5" />
          </svg>
        </button>
        <div
          id="folded-pages"
          inert={!open}
          // Over the page, so closing it doesn't move what you jump to.
          className="bg-background absolute inset-x-6 top-full grid grid-rows-[0fr] transition-[grid-template-rows] duration-200 ease-out data-open:grid-rows-[1fr] motion-reduce:transition-none"
          data-open={open || undefined}
        >
          <div className="overflow-hidden">
            <div className="border-b-[0.5px] py-3">
              <Links onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
