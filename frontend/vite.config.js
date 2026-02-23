import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  optimizeDeps: {
    include: [
      'react-konva',
      'konva',
      'framer-motion',
      'framer-motion-3d',
      'lucide-react',
      'canvas-confetti'
    ],
    exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util'] // In case they are ever added
  },
  build: {
    commonjsOptions: {
      include: [/node_modules/],
      transformMixedEsModules: true
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },

})
