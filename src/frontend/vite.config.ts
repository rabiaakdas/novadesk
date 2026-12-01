import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], server: { strictPort: true, proxy: { '/api': 'http://localhost:5085', '/health': 'http://localhost:5085' } } });
