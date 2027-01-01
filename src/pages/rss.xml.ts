import type { APIRoute } from "astro";
import { listEpisodes, listPosts } from "../lib/content";
import { brand, episodePath, postPath, siteDescription } from "../lib/site";

const limit = 50;
const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const GET: APIRoute = async ({ site }) => {
  const [episodes, posts] = await Promise.all([listEpisodes(), listPosts()]);
  const items = [
    ...episodes.flatMap(({ id, data }) =>
      data.release
        ? [{ ...data, path: episodePath(id), at: data.release.publishedAt }]
        : [],
    ),
    ...posts.map(({ id, data }) => ({
      ...data,
      path: postPath(id),
      at: `${data.publishedAt}T12:00:00+02:00`,
    })),
  ]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, limit)
    .map(({ title, seoDescription, path, at }) => {
      const url = new URL(path, site).href;
      return `<item><title>${escape(title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(at).toUTCString()}</pubDate><description>${escape(seoDescription)}</description></item>`;
    });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${brand}</title><link>${new URL("/", site)}</link><description>${escape(siteDescription)}</description><language>ar-lb</language><atom:link href="${new URL("/rss.xml", site)}" rel="self" type="application/rss+xml"/>${items.join("")}</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
};
