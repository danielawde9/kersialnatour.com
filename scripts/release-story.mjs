// Publishes one finished story on the site, after its video is public.
// release-story.mjs <draft.md> <YouTube ID> <timeline.json>
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const channelId = "UC5V0SMJeYoTCpCcw2arfeAQ";
const [draft, id, timeline] = process.argv.slice(2);
if (!draft || !/^[\w-]{11}$/.test(id ?? "") || !timeline)
  throw new Error(
    "Usage: release-story.mjs <draft.md> <YouTube ID> <timeline.json>",
  );

const site = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const story = join(site, "src/content/episodes/published", basename(draft));
if (existsSync(story)) throw new Error(`Already published: ${story}`);

const response = await fetch(`https://www.youtube.com/watch?v=${id}`, {
  signal: AbortSignal.timeout(20000),
  headers: { "User-Agent": "Mozilla/5.0" },
});
const page = await response.text();
const value = (name) =>
  new RegExp(`"${name}":"?([^",}]+)`).exec(page)?.[1] ?? "";
// An unlisted or private video must never put its story online.
if (value("isUnlisted") !== "false" || value("isPrivate") !== "false")
  throw new Error(`${id} is not public on YouTube yet`);
if (value("externalChannelId") !== channelId)
  throw new Error(`${id} belongs to another channel`);
const publishedAt = value("publishDate");
const seconds = Number(value("lengthSeconds"));
if (!publishedAt.includes("T") || !(seconds > 0))
  throw new Error("YouTube did not give the publish date or length");

const transcript = JSON.parse(readFileSync(timeline, "utf8"))
  .cues.map(({ text }) => text.replaceAll("|", " ").trim())
  .filter(Boolean)
  .join(" ");
const release = `release:
  youtubeId: "${id}"
  publishedAt: "${publishedAt}"
  seconds: ${seconds}
  transcript: ${JSON.stringify(transcript)}
---`;
const text = readFileSync(draft, "utf8");
const end = text.indexOf("\n---", 3);
writeFileSync(
  story,
  `${text.slice(0, end + 1)}${release}${text.slice(end + 4)}`,
);

// The dev server links the private drafts here. A build must not see them.
rmSync(join(site, "src/content/episodes/drafts"), { force: true });
const run = (...args) =>
  execFileSync("pnpm", args, { cwd: site, stdio: "inherit", timeout: 300000 });
run("run", "assets");
run("exec", "prettier", "--write", story);
run("run", "ci");

console.log(`
Ready: ${story}
Compare its text with the final video, then remove the draft, commit the story
and public/media, push, and check the live page.`);
