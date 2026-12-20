import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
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
