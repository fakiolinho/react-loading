import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const demoRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root: demoRoot,
  base: '/react-loading/',
  plugins: [react()],
  resolve: {
    alias: {
      'react-loading': fileURLToPath(
        new URL('../src/index.tsx', import.meta.url),
      ),
    },
  },
});
