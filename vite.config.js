import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Memungkinkan akses dari HP / perangkat lain di jaringan lokal (Network URL)
    port: 5173,
    strictPort: false, // Otomatis mencari port berikutnya jika 5173 terpakai
    open: true
  },
  preview: {
    host: true,
    port: 4173
  }
});