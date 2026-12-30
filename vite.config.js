import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// BASE is injected at build time for GitHub Pages (BASE=/<repo>/)
export default defineConfig({
  base: process.env.BASE || '/',
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1400 },
})
