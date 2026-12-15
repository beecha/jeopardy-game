// Vite is the development server and build tool.
// The React plugin teaches it to understand JSX (HTML-like syntax inside JavaScript).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
