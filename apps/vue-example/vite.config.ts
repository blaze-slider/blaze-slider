import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue()],
  // the linked slider has its own copy, for its tests
  resolve: { dedupe: ['vue'] },
})
