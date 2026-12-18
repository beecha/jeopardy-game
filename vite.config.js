// Vite is the development server and build tool.
// The React plugin teaches it to understand JSX (HTML-like syntax inside JavaScript).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The built page loads its files with addresses RELATIVE to itself
  // ("./assets/app.js") instead of from the site root ("/assets/app.js").
  // On GitHub Pages the game lives in a subfolder,
  // https://beecha.github.io/jeopardy-game/, so "/assets/..." would look in
  // the wrong place. Relative addresses work in any folder, whatever the
  // repo is called, and also when you open dist/ another way.
  base: './',
});
