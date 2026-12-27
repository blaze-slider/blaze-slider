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
