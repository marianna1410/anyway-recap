import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// `base: './'` keeps the build portable: it works on Vercel and in a private preview alike.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
