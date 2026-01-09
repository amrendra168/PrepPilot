
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: {
    // Shimming process.env for the browser
    'process.env': process.env
  },
  server: {
    port: 3000
  }
});
