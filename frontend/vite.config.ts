import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    // Listen on 0.0.0.0, not just localhost — required for the dev server to
    // be reachable through GitHub Codespaces' port forwarding (or any other
    // container/VM setup). Telegram itself needs an HTTPS URL to load the
    // Mini App; forwarding this port is how you get one in Codespaces
    // without setting up certificates yourself (see root README).
    host: true,
  },
});
