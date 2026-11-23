import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The Markdown pages the group edits. `owner` is the member responsible for the page;
// set `status: reviewed` once they have rewritten it in their own words.
const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    owner: z.string(),
    status: z.enum(['draft', 'reviewed']),
  }),
});

export const collections = { pages };
