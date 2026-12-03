import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';

// Copies the page titles and descriptions next to index.html, where public/server.js reads them
// to put the right <title>, description, share card and structured data in the first HTML Google sees.
const seoPages = () => ({
  name: 'seo-pages',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'seo-pages.json', source: readFileSync('src/seo/pages.json', 'utf8') });
  },
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), seoPages()],
  server: { port: 3000, open: true },
  build: {
    outDir: 'dist', // Hostinger's output directory (scripts/copy-build.mjs mirrors it to build/); the Azure deploy uploads dist
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    // No manualChunks: splitting React and MUI into separate chunks breaks their load order.
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: false,
    include: ['src/**/*.test.{js,jsx}'],
  },
});
