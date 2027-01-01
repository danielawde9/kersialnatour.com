import { getCollection, type CollectionEntry } from "astro:content";
import { topicIds } from "./topics";

export type Episode = CollectionEntry<"episodes">;

const minimumPerTopic = 2;
const relatedLimit = 3;

export async function listEpisodes() {
  return (await getCollection("episodes")).sort(
    (a, b) => a.data.order - b.data.order,
  );
}

export async function listPosts() {
  return (await getCollection("posts")).sort(
    (a, b) =>
      b.data.publishedAt.localeCompare(a.data.publishedAt) ||
      a.id.localeCompare(b.id),
  );
}

// A topic page appears by itself once enough released stories belong to it.
export async function listTopics() {
  const all = await listEpisodes();
  return topicIds
    .map((id) => ({
      id,
      episodes: all.filter(({ data }) => data.topics.includes(id)),
    }))
    .filter(({ episodes }) => episodes.length >= minimumPerTopic);
}

export function neighbours(episode: Episode, all: Episode[]) {
  const index = all.findIndex(({ id }) => id === episode.id);
  const previous = all[index - 1];
  const next = all[index + 1];
  const shown = [episode.id, previous?.id, next?.id];
  const shared = (other: Episode) =>
    other.data.topics.filter((topic) => episode.data.topics.includes(topic))
      .length;
  const related = all
    .filter(({ id }) => !shown.includes(id))
    .sort((a, b) => shared(b) - shared(a) || a.data.order - b.data.order)
    .slice(0, relatedLimit);
  return { previous, next, related };
}
