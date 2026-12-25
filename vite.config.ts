import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relative base so the built app works from file:// inside Electron.
  base: './',
  server: {
    host: '0.0.0.0',
    port: 5173,
    // Preview is served through a proxied sandbox host: allow any host/origin.
    allowedHosts: true,
    cors: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
    // The app is served through the sandbox proxy host, not localhost.
    allowedHosts: true,
    cors: true,
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2200,
  },
})
