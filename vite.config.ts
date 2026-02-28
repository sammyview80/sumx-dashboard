import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Use 5001 to avoid conflict with macOS AirPlay Receiver on port 5000
const API_BASE = process.env.VITE_API_BASE ?? 'http://localhost:5001'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: API_BASE,
        changeOrigin: true,
      },
      '/health': { target: API_BASE, changeOrigin: true },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
