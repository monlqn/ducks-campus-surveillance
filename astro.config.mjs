// @ts-check
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { rehypeSiteLinks } from './src/lib/rehype-site-links.mjs';

const base = '/ducks-campus-surveillance';

// Served from GitHub Pages at https://monlqn.github.io/ducks-campus-surveillance/
export default defineConfig({
  site: 'https://monlqn.github.io',
  base,
  trailingSlash: 'always',
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [react()],
  markdown: {
    rehypePlugins: [[rehypeSiteLinks, { base }]],
  },
});
