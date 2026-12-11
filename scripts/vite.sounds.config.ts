// Builds src/audio/voices.ts as a standalone script for offline rendering (scripts/render-sounds.py).
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'node_modules/.cache/sounds',
    emptyOutDir: true,
    lib: { entry: 'src/audio/voices.ts', name: 'Voices', formats: ['iife'], fileName: () => 'voices.js' },
  },
});
