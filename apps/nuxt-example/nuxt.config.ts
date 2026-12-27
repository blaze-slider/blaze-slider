import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  telemetry: false,
  css: [
    'blaze-slider/dist/blaze.css',
    fileURLToPath(new URL('../style.css', import.meta.url)),
  ],
  app: { pageTransition: { name: 'page', mode: 'out-in' } },
})
