import solid from '@solidjs/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({
  // This makes the HTML page and the server by itself.
  plugins: [solid({ ssr: true, start: { nodeServer: true } })],
  // the linked slider has its own copy, for its tests
  resolve: { dedupe: ['solid-js', '@solidjs/web'] },
})
