import Link from 'next/link';
import { linkStyle } from '@/lib/links';

export default function NotFound() {
  return (
    <main className="text-muted-foreground mx-auto flex min-h-dvh max-w-[623px] flex-col justify-center px-6 pb-24 text-[15px] leading-[1.6]">
      <h1 className="text-foreground text-xl font-medium tracking-[-0.01em]">
        Page not found
      </h1>
      <p className="mt-2">
        It may have moved. Try the{' '}
        <Link href="/docs" className={linkStyle}>
          docs
        </Link>{' '}
        or the{' '}
        <Link href="/" className={linkStyle}>
          home page
        </Link>
        .
      </p>
    </main>
  );
}
