import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// A Api do Kane roda em 127.0.0.1:5200 (launchSettings). O proxy evita CORS em desenvolvimento;
// `ws: true` leva o WebSocket do SignalR junto. KANE_API troca o destino (outra Api, outra porta).
const API = process.env.KANE_API ?? 'http://127.0.0.1:5200';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // O pacote de UI (ligado por link) tem o próprio node_modules: sem isto o Radix usa um React diferente do app e quebra com hooks nulos.
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }, dedupe: ['react', 'react-dom'] },
  server: { proxy: { '/api': API, '/health': API, '/hubs': { target: API, ws: true } } },
  test: { environment: 'jsdom', globals: true, setupFiles: ['./vitest.setup.ts'] },
});
