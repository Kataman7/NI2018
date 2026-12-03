import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
export default defineConfig(({ mode }) => {
  const { VITE_TUNNEL_FRONTEND_URL } = loadEnv(mode, process.cwd(), 'VITE_');
  const allowedHosts = VITE_TUNNEL_FRONTEND_URL ? [new URL(VITE_TUNNEL_FRONTEND_URL).hostname] : [];
  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: { port: 5173, strictPort: true, allowedHosts },
    preview: { port: 5173, strictPort: true, allowedHosts },
  };
});
