import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/*
 * Content lives in src/content/<collection>/<slug>/index.mdx (or <slug>.mdx).
 * The folder/file name becomes the URL slug.
 *
 * `draft: true` entries show up in `npm run dev` (with a DRAFT badge) but are
 * never built in production, so they can't reach the site, RSS or sitemap.
 * See src/lib/content.ts.
 */

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      /** One line. Shows on cards, link previews and under the title. */
      summary: z.string().min(1).max(160),
      date: z.coerce.date(),
      tags: z.array(z.string()).default([]),
      /** Featured projects are listed first on the home page. */
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
      status: z.enum(['shipped', 'in progress', 'experiment']),
      /**
       * Either an image (png/jpg/webp/gif, kept next to the .mdx file):
       *   cover: { image: ./cover.png, alt: "..." }
       * or a video (mp4/webm in public/) with a poster image used for
       * cards and link previews:
       *   cover: { video: /projects/<slug>/demo.mp4, poster: ./poster.png, alt: "..." }
       */
      cover: z
        .union([
          z.strictObject({
            image: image(),
            alt: z.string().min(1, 'Cover needs alt text'),
          }),
          z.strictObject({
            video: z.string().regex(/^\/.+\.(mp4|webm)$/, 'Video must be a path in public/, e.g. /projects/my-thing/demo.mp4'),
            poster: image(),
            alt: z.string().min(1, 'Cover needs alt text'),
          }),
        ])
        .optional(),
      links: z
        .strictObject({
          demo: z.url().optional(),
          repo: z.url().optional(),
          /** A full URL, or a path on this site like /writing/my-post/ */
          writeup: z.union([z.url(), z.string().regex(/^\//)]).optional(),
        })
        .default({}),
    }),
});

const writing = defineCollection({
  loader: glob({ base: './src/content/writing', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1).max(200),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, writing };
