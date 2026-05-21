import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Vercel looks for build output in 'dist' by default — this is already Vite's default
    outDir: 'dist',
    // Generate source maps for easier error tracing in production
    sourcemap: false,
  },
  server: {
    port: 3000,
    // Dev-only proxy so you can use /api without CORS issues locally.
    // This is ignored in production builds.
    proxy: {
      '/api': {
        target: process.env.VITE_API_BASE_URL || 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
