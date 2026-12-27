// Prints what a server renders. Svelte compiles components in a different way
// for that, so this has a Vite of its own.
import { fileURLToPath } from 'node:url'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  resolve: {
    alias: {
      '#count-slides': fileURLToPath(
        new URL('../../src/svelte/count-slides.ts', import.meta.url)
      ),
    },
  },
  plugins: [svelte()],
})
const { served } = await server.ssrLoadModule('/tests/svelte/entry-server.ts')
const output = JSON.stringify(await served())
await server.close()
console.log(output)
