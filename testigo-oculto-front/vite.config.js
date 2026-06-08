import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    watch: {
      usePolling: true,
    },
    proxy: {
      '/api': {
        // En Docker, VITE_API_URL será http://transaction-engine-app:8081
        // De forma local, será http://localhost:8081 (por defecto)
        target: process.env.VITE_API_URL || 'http://localhost:8081',
        changeOrigin: true,
      }
    }
  }
})
