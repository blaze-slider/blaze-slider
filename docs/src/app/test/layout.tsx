import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Page load tests',
  robots: { index: false, follow: false },
};

export default function TestLayout({ children }: { children: ReactNode }) {
  return (
    <main className="text-muted-foreground mx-auto w-full max-w-[36rem] px-6 pt-10 pb-16 text-sm leading-6 sm:pt-20">
      {children}
    </main>
  );
}
