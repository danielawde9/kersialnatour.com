import { getCollection } from "astro:content";

export async function listEpisodes() {
  return (await getCollection("episodes")).sort(
    (a, b) => a.data.order - b.data.order,
  );
}

export async function listPosts() {
  return (await getCollection("posts")).sort((a, b) =>
    b.data.publishedAt.localeCompare(a.data.publishedAt),
  );
}
