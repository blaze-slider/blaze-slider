import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // the linked slider has its own copy, for its tests
  resolve: { dedupe: ['react', 'react-dom'] },
})
