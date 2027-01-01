import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const release = z.object({
  youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
  publishedAt: z.iso.datetime({ offset: true }),
});

const episodes = defineCollection({
  loader: glob({
    base: "./src/content/episodes",
    pattern: import.meta.env.DEV ? "{published,drafts}/*.md" : "published/*.md",
    generateId: ({ data }) => slug.parse(data.slug),
  }),
  schema: z.object({
    slug,
    title: z.string().min(1),
    description: z.string().min(1),
    order: z.number().int().positive(),
    cover: z.string().regex(/^s\d\d-[a-z-]+$/),
    release: import.meta.env.DEV ? release.optional() : release,
  }),
});

const posts = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "*.{md,mdx}" }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    publishedAt: z.iso.date(),
  }),
});

export const collections = { episodes, posts };
