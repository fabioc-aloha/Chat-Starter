import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'ChatAssistantStarterKit',
      fileName: 'chat-assistant-starter-kit',
    },
    rollupOptions: {
      external: ['react', 'react-dom', '@azure/msal-browser', '@azure/msal-react'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          '@azure/msal-browser': 'MsalBrowser',
          '@azure/msal-react': 'MsalReact',
        },
      },
    },
  },
});
