import solid from '@solidjs/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [solid()],
  // the linked slider has its own copy, for its tests
  resolve: { dedupe: ['solid-js', '@solidjs/web'] },
})
