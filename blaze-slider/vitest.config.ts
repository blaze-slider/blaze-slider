import { fileURLToPath } from 'node:url'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'

const test = { environment: 'jsdom', globals: true }
const solidTests = 'tests/solid.test.ts'
const svelteTests = 'tests/svelte.test.ts'

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          ...test,
          name: 'main',
          exclude: ['node_modules', solidTests, svelteTests],
        },
      },
      {
        test: {
          ...test,
          name: 'solid',
          include: [solidTests],
          server: { deps: { inline: [/solid-js/, /@solidjs/] } },
        },
        // Without this it gets the Solid for servers, because it runs in Node.
        resolve: { conditions: ['browser'] },
      },
      {
        test: { ...test, name: 'svelte', include: [svelteTests] },
        plugins: [svelte()],
        resolve: {
          conditions: ['browser'],
          // in package.json, this is the one in dist
          alias: {
            '#count-slides': fileURLToPath(
              new URL('src/svelte/count-slides.browser.ts', import.meta.url)
            ),
          },
        },
      },
    ],
  },
})
