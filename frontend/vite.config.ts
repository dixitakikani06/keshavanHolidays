import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const api = process.env.API_URL ?? 'http://localhost:5080';

export default defineConfig({
  plugins: [react()],
  server: { port: 5273, strictPort: true, proxy: { '/api': api, '/uploads': api } },
  build: { chunkSizeWarningLimit: 700 } // the 3D library loads separately, only on the home page
});
