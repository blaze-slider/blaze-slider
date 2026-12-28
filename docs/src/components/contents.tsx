'use client';

import Link from 'next/link';
import { type ReactNode, useSyncExternalStore } from 'react';
import { navLinkStyle } from '@/lib/links';

interface Heading {
  id: string;
  title: ReactNode;
}

function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true });
  window.addEventListener('resize', onChange);
  return () => {
    window.removeEventListener('scroll', onChange);
    window.removeEventListener('resize', onChange);
  };
}

/** The section being read: the last to start in the top third of the window. */
function findCurrent(headings: Heading[]) {
  const { scrollHeight } = document.documentElement;
  // The last section can be too short to get that far up.
  if (window.scrollY > 0 && window.scrollY + innerHeight >= scrollHeight - 1) {
    return headings.at(-1)?.id;
  }
  return headings.findLast(({ id }) => {
    const heading = document.getElementById(id);
    return heading && heading.getBoundingClientRect().top <= innerHeight / 3;
  })?.id;
}

/** Links to the sections of a page, beside the column when there's room. */
export function Contents({ headings }: { headings: Heading[] }) {
  const current = useSyncExternalStore(
    subscribe,
    () => findCurrent(headings),
    () => undefined
  );
  return (
    <nav
      aria-label="On this page"
      className="fixed top-0 right-[max(4rem,50%-39rem)] bottom-0 hidden w-48 overflow-y-auto mask-[linear-gradient(#000_calc(100%-4rem),transparent)] pt-28 pb-16 min-[1200px]:block"
    >
      <ul>
        {headings.map(({ id, title }) => (
          <li key={id}>
            <Link
              href={`#${id}`}
              aria-current={id === current ? 'location' : undefined}
              className={navLinkStyle}
            >
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
