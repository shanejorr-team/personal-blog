import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const copy = z.object({ title: z.string().min(1), description: z.string().min(1) });

function posts(folder: string) {
  return defineCollection({
    loader: glob({ base: './src/content/' + folder, pattern: '**/index.{md,mdx}' }),
    schema: ({ image }) => copy.extend({
      date: z.coerce.date(),
      location: z.string().optional(),
      country: z.string().optional(),
      featuredImage: image().optional(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
    }),
  });
}

export const collections = {
  'photography-journal': posts('photography-journal'),
  writings: posts('writings'),
  adoption: posts('adoption'),
  pages: defineCollection({
    loader: glob({ base: './src/content/pages', pattern: ['*.md', '!*.es.md'] }),
    schema: copy,
  }),
  spanish: defineCollection({
    loader: glob({
      base: './src/content',
      pattern: ['*/*/es.{md,mdx}', 'pages/*.es.md'],
      generateId: ({ entry }) => entry.replace(/(?:\/es|\.es)\.mdx?$/, ''),
    }),
    schema: copy.extend({ location: z.string().optional(), sourceHash: z.string() }),
  }),
};
