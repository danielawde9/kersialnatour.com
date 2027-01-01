import type { APIRoute } from "astro";
import { listEpisodes, listPosts, listTopics } from "../lib/content";
import { latest } from "../lib/dates";
import {
  coverPath,
  episodePath,
  postPath,
  topicPath,
  youtubeEmbed,
} from "../lib/site";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const GET: APIRoute = async ({ site }) => {
  const [all, posts, topics] = await Promise.all([
    listEpisodes(),
    listPosts(),
    listTopics(),
  ]);
  const absolute = (path: string) => new URL(path, site).href;
  const entry = (path: string, lastmod?: string, extra = "") =>
    `<url><loc>${absolute(path)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}${extra}</url>`;

  const episodes = all.flatMap(({ id, data }) =>
    data.release
      ? [
          {
            id,
            data,
            release: data.release,
            changed: data.updatedAt ?? data.release.publishedAt,
          },
        ]
      : [],
  );
  const changedPosts = posts.map(({ id, data }) => ({
    id,
    changed: data.updatedAt ?? data.publishedAt,
  }));
  const newestEpisode = latest(episodes.map(({ changed }) => changed));
  const newestPost = latest(changedPosts.map(({ changed }) => changed));

  const urls = [
    entry("/", latest([newestEpisode, newestPost])),
    entry("/episodes/", newestEpisode),
    ...topics.map(({ id, episodes: members }) =>
      entry(
        topicPath(id),
        latest(
          episodes
            .filter((episode) => members.some((m) => m.id === episode.id))
            .map(({ changed }) => changed),
        ),
      ),
    ),
    ...episodes.map(({ id, data, release, changed }) =>
      entry(
        episodePath(id),
        changed,
        `<video:video><video:thumbnail_loc>${absolute(coverPath(data.cover))}</video:thumbnail_loc><video:title>${escape(data.title)}</video:title><video:description>${escape(data.seoDescription)}</video:description><video:player_loc>${youtubeEmbed(release.youtubeId)}</video:player_loc><video:duration>${release.seconds}</video:duration><video:publication_date>${release.publishedAt}</video:publication_date></video:video>`,
      ),
    ),
    entry("/blog/", newestPost),
    ...changedPosts.map(({ id, changed }) => entry(postPath(id), changed)),
    entry("/about/"),
    entry("/contact/"),
    entry("/privacy/"),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">${urls.join("")}</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
