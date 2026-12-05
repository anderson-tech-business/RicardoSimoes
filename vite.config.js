import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Gera um único dist/index.html autocontido (fácil de enviar ao cliente ou hospedar em qualquer lugar).
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './',
});
