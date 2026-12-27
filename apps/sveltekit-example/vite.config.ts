import adapter from '@sveltejs/adapter-node'
import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [sveltekit({ adapter: adapter({ out: 'dist' }) })],
  // the linked slider has its own copy, for its tests
  resolve: { dedupe: ['svelte'] },
})
