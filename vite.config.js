import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { cacheMiddleware } from './server-cache.js';

export default defineConfig({
  plugins: [
    react(),
    basicSsl(),
    {
      name: 'cache-middleware',
      configureServer(server) {
        server.middlewares.use(cacheMiddleware());
      }
    }
  ],
  server: {
    port: 8080,
    hmr: {
      protocol: 'wss',
      host: 'localhost',
      port: 8080
    },
    proxy: {
      '/api/wayback': {
        target: 'https://archive.org',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/wayback/, '/wayback'),
        secure: true
      },
      '/web': {
        target: 'https://web.archive.org',
        changeOrigin: true,
        secure: true
      }
    }
  }
});
