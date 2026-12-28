import NextLink from 'next/link';
import type { ComponentProps } from 'react';

/** A link. If it goes to another site, that opens in a new tab. */
export function Link({ href = '', children, ...props }: ComponentProps<'a'>) {
  return href.startsWith('http') ? (
    <a href={href} target="_blank" rel="noopener" {...props}>
      {children}
    </a>
  ) : (
    <NextLink href={href} {...props}>
      {children}
    </NextLink>
  );
}
