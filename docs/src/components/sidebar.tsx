'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { navLinkStyle, repo } from '@/lib/links';
import { groups, pageUrl } from '@/lib/pages';

function Links({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const link = (href: string, title: string) => (
    <Link
      href={href}
      aria-current={pathname === href ? 'page' : undefined}
      onClick={onNavigate}
      className={navLinkStyle}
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
          <a
            href={repo}
            target="_blank"
            rel="noopener"
            className={navLinkStyle}
          >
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
  const folded = useRef<HTMLElement>(null);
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

  // The open list covers the page, so it closes when the focus goes there.
  useEffect(() => {
    if (!open) return;
    const close = ({ target }: FocusEvent) => {
      if (!folded.current!.contains(target as Node)) setOpen(false);
    };
    document.addEventListener('focusin', close);
    return () => document.removeEventListener('focusin', close);
  }, [open]);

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
        ref={folded}
        aria-label="Pages"
        className="relative z-10 mx-auto w-full max-w-[36rem] px-6 pt-3 min-[1120px]:hidden"
      >
        <button
          type="button"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="folded-pages"
          onClick={() => setOpen(!open)}
          className="group relative z-10 flex h-12 w-full items-center outline-offset-2 focus-visible:outline-2"
        >
          {/* Two lines that turn into a cross. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="stroke-subtle-foreground size-4 stroke-[1.5] *:origin-center *:[transform-box:fill-box] motion-safe:*:transition-transform motion-safe:*:duration-200 motion-safe:*:ease-out"
            strokeLinecap="round"
          >
            <path
              d="M.75 3.75h14.5"
              className="group-aria-expanded:translate-y-[4.25px] group-aria-expanded:rotate-45"
            />
            <path
              d="M.75 12.25h14.5"
              className="group-aria-expanded:-translate-y-[4.25px] group-aria-expanded:-rotate-45"
            />
          </svg>
        </button>
        <div
          id="folded-pages"
          inert={!open}
          className="bg-background fixed inset-0 pt-15 [clip-path:inset(0_0_100%)] data-open:[clip-path:inset(0)] motion-safe:transition-[clip-path] motion-safe:duration-200 motion-safe:ease-out"
          data-open={open || undefined}
        >
          {/* Below the button, also when it scrolls. */}
          <div className="h-full overflow-y-auto overscroll-contain">
            <div className="mx-auto max-w-[36rem] px-6 pt-28 pb-6">
              <Links onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
