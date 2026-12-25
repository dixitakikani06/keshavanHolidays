import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const api = process.env.API_URL ?? 'http://localhost:5080';
// The private address of the admin. It must match "Admin:Path" in the API's appsettings.json.
const path = process.env.ADMIN_PATH ?? 'keshvam-desk';

export default defineConfig({
  base: `/${path}/`,
  plugins: [react()],
  server: { port: 5274, strictPort: true, proxy: { '/api': api, '/uploads': api } }
});
