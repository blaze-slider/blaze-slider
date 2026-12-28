import './global.css';
import { description, siteUrl } from '@/lib/links';
import { GeistSans } from 'geist/font/sans';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import Script from 'next/script';

// Only the Latin characters, the ligatures, cv01 and cv03, without the icons.
const openMono = localFont({
  src: [
    { path: './fonts/OpenMonoNerd-Regular.woff2', weight: '400' },
    { path: './fonts/OpenMonoNerd-Medium.woff2', weight: '500' },
  ],
  variable: '--font-open-mono',
  fallback: ['ui-monospace', 'monospace'],
  adjustFontFallback: false,
});

const title = 'Blaze Slider';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: { url: '/apple-touch-icon.png', sizes: '180x180' },
  },
  title: {
    default: title,
    template: `%s | ${title}`,
  },
  description,
  keywords: [
    'slider',
    'carousel',
    'javascript',
    'typescript',
    'react',
    'zero layout shift',
    'swiper alternative',
    'slick alternative',
  ],
  authors: [{ name: 'Manan Tank', url: 'https://manantank.dev' }],
  creator: 'Manan Tank',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: title,
    title,
    description,
  },
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${GeistSans.variable} ${openMono.variable} font-sans antialiased`}
    >
      <head>
        {process.env.NODE_ENV === 'development' && (
          <Script
            src="https://unpkg.com/react-grab@0.2.0/dist/index.global.js"
            crossOrigin="anonymous"
            strategy="beforeInteractive"
          />
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}
