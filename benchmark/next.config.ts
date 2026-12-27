import path from 'node:path'
import type { NextConfig } from 'next'

const config: NextConfig = {
  // Strict mode starts everything twice in development.
  reactStrictMode: false,
  // blaze-slider is a link to the folder next to this one.
  turbopack: { root: path.join(import.meta.dirname, '..') },
}

export default config
