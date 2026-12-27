import { Sidebar } from '@/components/sidebar';
import { linkStyle } from '@/lib/links';

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="text-muted-foreground flex min-h-dvh flex-col text-[15px] leading-[1.6]">
      <Sidebar />
      <main className="mx-auto w-full max-w-[623px] grow px-6">{children}</main>
      <footer className="mx-auto w-full max-w-[623px] px-6 pt-24 pb-12 text-center">
        Made by{' '}
        <a
          href="https://x.com/MananTank_"
          target="_blank"
          rel="noopener"
          className={linkStyle}
        >
          Manan Tank
        </a>
      </footer>
    </div>
  );
}
