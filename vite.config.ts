import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [viteSingleFile()],
  build: {
    outDir: 'dist',
    // Don't wipe dist/ on every build so esbuild's code.js output is preserved
    // when both build steps run together.
    emptyOutDir: false,
    // Inline all assets so the output is a single self-contained HTML file.
    // This is required because Figma loads plugin UI as a data: URI, which
    // cannot resolve any relative external script or stylesheet references.
    assetsInlineLimit: Infinity,
    rollupOptions: {
      input: 'ui.html',
      output: {
        // Keep the output HTML name predictable for the manifest reference.
        entryFileNames: 'ui.js',
      },
    },
    sourcemap: true,
  },
});
