import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [svelte()],
  // the linked slider has its own copy, for its tests
  resolve: { dedupe: ['svelte'] },
})
