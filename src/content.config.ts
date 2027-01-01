import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { topicIds } from "./lib/topics";

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const release = z.object({
  youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
  publishedAt: z.iso.datetime({ offset: true }),
  seconds: z.number().int().positive(),
  transcript: z.string().min(1),
});
const seoDescription = z.string().min(110).max(165);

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
    seoTitle: z.string().min(1),
    seoDescription,
    topics: z.array(z.enum(topicIds)).min(1),
    updatedAt: z.iso.datetime({ offset: true }).optional(),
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
    seoDescription,
    art: z.enum(["behind", "night"]),
    episodes: z.array(slug),
    publishedAt: z.iso.date(),
    updatedAt: z.iso.date().optional(),
  }),
});

export const collections = { episodes, posts };
