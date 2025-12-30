import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
    port: 3000,
    strictPort: false,
    proxy: {
      '/api': {
        target: 'http://localhost:9091',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
