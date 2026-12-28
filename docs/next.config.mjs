import createMDX from '@next/mdx';

const withMDX = createMDX({
  options: {
    // Named, not imported, because Turbopack can't take functions.
    remarkPlugins: ['remark-gfm'],
    rehypePlugins: ['rehype-slug'],
  },
});

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/og/docs/:path*/image.png',
        destination: '/opengraph-image.png',
        permanent: true,
      },
      { source: '/docs/installation', destination: '/docs', permanent: true },
      ...[
        'framework',
        'tutorial/setup',
        'tutorial/initialize',
        'api/blaze-slider',
      ].map((page) => ({
        source: `/docs/${page}`,
        destination: '/docs/javascript',
        permanent: true,
      })),
      {
        source: '/docs/tutorial/layout-shift',
        destination: '/docs/javascript#layout-shifts',
        permanent: true,
      },
      {
        source: '/docs/tutorial/layout-shift.mdx',
        destination: '/docs/javascript.mdx',
        permanent: true,
      },
      {
        source: '/docs/api/methods',
        destination: '/docs/javascript#methods',
        permanent: true,
      },
      {
        source: '/docs/api/methods.mdx',
        destination: '/docs/javascript.mdx',
        permanent: true,
      },
      ...['tutorial/config', 'api/config'].flatMap((page) => [
        {
          source: `/docs/${page}`,
          destination: '/docs#configuration',
          permanent: true,
        },
        {
          source: `/docs/${page}.mdx`,
          destination: '/docs.mdx',
          permanent: true,
        },
      ]),
      // Each option used to have a page of its own.
      ...[
        'slides-to-show',
        'slides-to-scroll',
        'slide-gap',
        'loop',
        'draggable',
        'enable-autoplay',
        'autoplay-interval',
        'autoplay-direction',
        'stop-autoplay-on-interaction',
        'transition-duration',
        'transition-timing-function',
      ].flatMap((page) => [
        {
          source: `/docs/api/${page}`,
          destination: `/docs/api/options#${page.replaceAll('-', '')}`,
          permanent: true,
        },
        {
          source: `/docs/api/${page}.mdx`,
          destination: '/docs/api/options.mdx',
          permanent: true,
        },
      ]),
    ];
  },
  async rewrites() {
    return [
      {
        source: '/docs/:path*.mdx',
        destination: '/llms.mdx/docs/:path*',
      },
    ];
  },
};

export default withMDX(config);
