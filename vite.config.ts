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
    rollupOptions: {
      output: {
        // The WebGL runtime and the Framer Motion runtime are already kept off
        // the critical path by the dynamic imports in `App.tsx`. This only
        // names the resulting chunks, so the build output says what it is —
        // and so a Three.js upgrade cannot invalidate the React or GSAP chunk
        // a returning visitor has already cached.
        //
        // Order matters: `three` must be matched before `@react-three`, or the
        // broader pattern wins.
        //
        // Framer Motion is deliberately *not* named here. Giving it its own
        // manual chunk earns it a `modulepreload` link in the entry HTML —
        // 130KB fetched on first paint for a rail that cannot appear until the
        // preloader has left. Left unnamed it rides inside the act rail's own
        // lazy chunk, which is exactly when it is wanted.
        manualChunks(id: string) {
          if (id.includes('node_modules/three')) return 'three'
          if (id.includes('node_modules/@react-three') || id.includes('node_modules/postprocessing'))
            return 'react-three'
          // GSAP and Lenis are the page's scroll engine — needed immediately.
          if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) return 'gsap'
          if (id.includes('node_modules/react')) return 'react'
          return undefined
        },
      },
    },
  },
})
