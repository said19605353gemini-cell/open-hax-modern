import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'esbuild',
    chunkSizeWarningLimit: 550,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor';
          }
          if (id.includes('src/i18n_ui_1') || id.includes('src/i18n_ui_3')) {
            return 'i18n-pack-a';
          }
          if (id.includes('src/i18n_ui_2') || id.includes('src/i18n_ui_4')) {
            return 'i18n-pack-b';
          }
        }
      }
    }
  },
  esbuild: {
    drop: ['console', 'debugger']
  }
});
