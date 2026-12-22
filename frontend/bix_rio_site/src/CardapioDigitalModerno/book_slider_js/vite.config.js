import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// O módulo é servido pelo site Bix Rio em /cardapio-digital/ (build estático em public/).
// base './' deixa os assets relativos, então funciona em qualquer subpasta.
export default defineConfig({
  base: './',
  plugins: [react()],
  // Só o index.html é ponto de entrada. Sem isso o Vite varre backend/templates/*.html
  // (que têm JSX dentro de <script>) e quebra com "JSX syntax extension is not enabled".
  optimizeDeps: {
    entries: ['index.html'],
  },
  build: {
    outDir: fileURLToPath(new URL('../../../public/cardapio-digital', import.meta.url)),
    emptyOutDir: true,
    assetsDir: 'assets',
    chunkSizeWarningLimit: 1500, // three.js é grande por natureza
  },
})
