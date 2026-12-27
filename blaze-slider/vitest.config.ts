import { defineConfig } from 'vitest/config'

const test = { environment: 'jsdom', globals: true }
const solid = 'tests/solid.test.ts'

export default defineConfig({
  test: {
    projects: [
      { test: { ...test, name: 'main', exclude: ['node_modules', solid] } },
      {
        test: {
          ...test,
          name: 'solid',
          include: [solid],
          server: { deps: { inline: [/solid-js/, /@solidjs/] } },
        },
        // Without this it gets the Solid for servers, because it runs in Node.
        resolve: { conditions: ['browser'] },
      },
    ],
  },
})
