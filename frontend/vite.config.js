import { defineConfig } from 'vite'
import { staticPreview } from './scripts/preview.mjs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild, isPreview }) => ({
  plugins: [react(), tailwindcss(), staticPreview()],
  appType: isPreview ? 'mpa' : 'spa',
  build: {
    // Only the client needs separate chunks for interactive models.
    rollupOptions: isSsrBuild
      ? {}
      : {
          output: {
            manualChunks(id) {
              // The main-thread globe also uses this geometry. If it imports the
              // grid chunk, a retried grid loses its default export and GL fails.
              if (id.endsWith('/src/components/flightGeometry.js')) return 'flightGeometry'
              // Keep the on-demand engine cached across revisions to the models.
              if (id.endsWith('/node_modules/three/build/three.core.js')) return 'three-core'
              if (id.endsWith('/node_modules/three/build/three.module.js')) return 'three-webgl'
            },
          },
        },
  },
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    // Serve the prerendered files through the same paths used by Vercel.
    host: true,
    port: 4173,
  },
}))
