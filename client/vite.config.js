import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/rankings': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/router': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/copilot': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/fleet': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      '/health': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
