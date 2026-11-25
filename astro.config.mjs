// @ts-check
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { rehypeSiteLinks } from './src/lib/rehype-site-links.mjs';

// Served from the root of its own address on Vercel. To serve it under a sub-path instead (GitHub Pages), set base
// to that path: every internal link goes through it.
const base = '/';

export default defineConfig({
  site: 'https://ducks-campus-surveillance.vercel.app',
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
