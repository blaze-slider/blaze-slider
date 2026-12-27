import './global.css';
import { siteUrl } from '@/lib/links';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import type { Metadata } from 'next';
import Script from 'next/script';

const title = 'Blaze Slider';
const description =
  'A high-performance, lightweight carousel library built for speed with zero layout shifts and minimal bundle size. 9x faster than Slick, under 4 KB gzipped.';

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
      className={`${GeistSans.variable} ${GeistMono.variable} font-sans antialiased`}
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
