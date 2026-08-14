import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    reportCompressedSize: false,
    // The WebGL runtime is kept off the critical path by the dynamic import in
    // `Hero.tsx`; Rollup's own chunking then isolates three / fiber / drei into
    // that lazy chunk automatically. Hand-written `manualChunks` would only
    // duplicate what the import boundary already expresses.
  },
})
