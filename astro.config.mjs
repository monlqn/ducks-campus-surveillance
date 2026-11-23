// @ts-check
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Served from GitHub Pages at https://monlqn.github.io/ducks-campus-surveillance/
export default defineConfig({
  site: 'https://monlqn.github.io',
  base: '/ducks-campus-surveillance',
  trailingSlash: 'always',
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [react()],
});
