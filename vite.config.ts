import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { copyFileSync } from 'fs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-license-to-dist',
      closeBundle() {
        const root = process.cwd()
        const src = resolve(root, 'LICENSE')
        const dest = resolve(root, 'dist', 'LICENSE')
        try {
          copyFileSync(src, dest)
        } catch {
          // ignore if LICENSE is missing or dist not yet created
        }
      },
    },
  ],
  base: '/react-chat-frontend/',
})
