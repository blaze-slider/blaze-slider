export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  telemetry: false,
  css: ['blaze-slider/dist/blaze.css', '~~/../style.css'],
  app: { pageTransition: { name: 'page', mode: 'out-in' } },
})
