import Image from 'next/image';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 pb-16 text-center text-sm">
      <Link href="/" className="outline-offset-4">
        <Image
          src="/logos/slipstream.svg"
          width={44}
          height={44}
          alt="Blaze Slider home"
        />
      </Link>
      <h1 className="mt-5">Page not found</h1>
      <Link
        href="/"
        className="text-subtle-foreground hover:text-foreground py-1.5 outline-offset-2"
      >
        Back to the home page
      </Link>
    </main>
  );
}
