import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const isProd = mode === 'production';

  return {
    server: {
      port: 3000,
      host: '127.0.0.1',
      strictPort: true,
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:3001',
          changeOrigin: false,
        },
      },
    },
    preview: {
      port: 4173,
      host: '127.0.0.1',
    },
    plugins: [react()],
    esbuild: {
      drop: isProd ? ['console', 'debugger'] : [],
    },
    build: {
      sourcemap: false,
      emptyOutDir: true,
      // vendor-three (537 kB raw / 133 kB gzip) is lazy-loaded strictly when entering the 3D simulator
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'lucide-react'],
            'vendor-three': ['three'],
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  };
});
