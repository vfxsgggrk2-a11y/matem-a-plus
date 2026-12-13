import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages: https://<user>.github.io/<repo>/  -> BASE_PATH=/<repo>/
export default defineConfig({
  base: process.env.BASE_PATH || './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 900 },
});
