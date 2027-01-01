import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const site = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const channel = resolve(site, "..");
const preview = process.argv[2] === "preview";
const publicDir = join(site, preview ? ".preview-public" : "public");
const media = join(publicDir, "media");

function webp(source, destination, width, height) {
  execFileSync(
    "cwebp",
    [
      "-quiet",
      "-q",
      "83",
      "-resize",
      String(width),
      String(height),
      source,
      "-o",
      destination,
    ],
    { stdio: "inherit", timeout: 15000 },
  );
}

function copyBrand() {
  webp(
    join(channel, "brand/logo/profile-1080.png"),
    join(media, "profile.webp"),
    192,
    192,
  );
  for (const size of [480, 850, 1080])
    webp(
      join(channel, "brand/build/behind.png"),
      join(media, `doorman-${size}.webp`),
      size,
      size,
    );
}

function drawShareImages(stories) {
  execFileSync(
    join(channel, "work/.venv/bin/python"),
    [
      join(site, "scripts/share-images.py"),
      channel,
      publicDir,
      join(site, "src/content/blog"),
      ...stories,
    ],
    { stdio: "inherit", timeout: 60000 },
  );
}

function copyCovers(stories) {
  const entries = readdirSync(stories);
  for (const entry of entries) {
    if (!/^s\d\d-[a-z-]+\.md$/.test(entry)) continue;
    const id = entry.slice(0, -3);
    webp(
      join(channel, "videos", id, "cover.png"),
      join(media, id + ".webp"),
      432,
      768,
    );
  }
}

const published = join(site, "src/content/episodes/published");
const draftLink = join(site, "src/content/episodes/drafts");
const privateDrafts = join(channel, "site-private/drafts");

// Only the generated media directory is reset. Draft artwork stays out of public/.
rmSync(media, { recursive: true, force: true });
mkdirSync(media, { recursive: true });
copyBrand();
copyCovers(published);
drawShareImages(preview ? [published, privateDrafts] : [published]);
if (preview) {
  for (const file of ["_headers", "_redirects"])
    copyFileSync(join(site, "public", file), join(publicDir, file));
  copyCovers(privateDrafts);
  rmSync(draftLink, { force: true });
  symlinkSync(privateDrafts, draftLink);
}
