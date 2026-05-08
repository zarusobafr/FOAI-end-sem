import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  server: {
    port: 5173,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react:    ['react', 'react-dom'],
          leaflet:  ['leaflet', 'react-leaflet'],
          recharts: ['recharts'],
          vendor:   ['axios', 'date-fns', 'lucide-react'],
        },
      },
    },
  },
});
