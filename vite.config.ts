import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
// Workspace pages are lazy-loaded; keep the initial client entry compact.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    // Vite 8 uses Rolldown code-splitting groups. Keep the IFC/BIM engine
    // in separately cacheable async vendor chunks rather than one 5 MB
    // BIMModelViewer bundle. BIMWorkspace still lazy-loads the viewer.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'ifc-web-ifc', test: /node_modules[\\/]web-ifc[\\/]/ },
            { name: 'bim-fragments', test: /node_modules[\\/]@thatopen[\\/]fragments[\\/]/ },
            { name: 'bim-components', test: /node_modules[\\/]@thatopen[\\/]components[\\/]/ },
            { name: 'three', test: /node_modules[\\/]three[\\/]/ },
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'vendor', test: /node_modules[\\/]/ },
          ],
        },
      },
    },
  },
});
