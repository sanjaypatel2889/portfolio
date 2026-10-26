import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    // the three.js chunk is ~330 kB gzipped by nature and is lazy-loaded
    chunkSizeWarningLimit: 1300,
    rollupOptions: {
      output: {
        // keep the heavy 3D + animation libraries in their own cacheable chunks
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei', '@react-three/postprocessing'],
          gsap: ['gsap', 'lenis'],
        },
      },
    },
  },
});
