import { Sidebar } from '@/components/sidebar';
import { version } from '../../../../blaze-slider/package.json';

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="text-muted-foreground flex min-h-dvh flex-col text-[15px] leading-[1.6]">
      <Sidebar />
      <main className="mx-auto w-full max-w-[623px] grow px-6">{children}</main>
      <footer className="mx-auto w-full max-w-[623px] px-6 pt-40 pb-12 text-center">
        Made by{' '}
        <a
          href="https://x.com/MananTank_"
          target="_blank"
          rel="noopener"
          className="hover:text-foreground transition-colors duration-150"
        >
          Manan Tank
        </a>
        <p className="text-subtle-foreground/60">v{version}</p>
      </footer>
    </div>
  );
}
