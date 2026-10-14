import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const katexFontsPath = join(__dirname, 'node_modules', 'katex', 'dist', 'fonts')
// Global user-level KaTeX fonts (outside the project folder)
const globalKatexFontsPath = join('C:', 'Users', 'User', 'node_modules', 'katex', 'dist', 'fonts')

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: true,
    fs: {
      allow: [
        // Allow Vite to serve files from the project root
        __dirname,
        // Allow KaTeX fonts (needed for math rendering) from project node_modules
        katexFontsPath,
        // Allow KaTeX fonts from global node_modules (outside project)
        globalKatexFontsPath,
      ],
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
})
