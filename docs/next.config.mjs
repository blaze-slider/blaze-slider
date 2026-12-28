/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/:slug.mdx',
        destination: '/llms.mdx/:slug',
      },
    ];
  },
};

export default config;
