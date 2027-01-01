import type { APIRoute } from "astro";
import { listEpisodes, listPosts } from "../lib/content";
import { episodePath, postPath } from "../lib/site";

export const GET: APIRoute = async ({ site }) => {
  const [episodes, posts] = await Promise.all([listEpisodes(), listPosts()]);
  const paths = [
    "/",
    "/blog/",
    "/about/",
    "/contact/",
    "/privacy/",
    ...episodes
      .filter(({ data }) => data.release)
      .map(({ id }) => episodePath(id)),
    ...posts.map(({ id }) => postPath(id)),
  ];
  const urls = paths.map(
    (path) => `<url><loc>${new URL(path, site)}</loc></url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
