import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const build = ".cloudflare/output/v1/workers/default/";
const assets = build + "assets/";
const read = (path) => readFileSync(assets + path, "utf8");
const stories = "src/content/episodes/published/";
const published = readdirSync(stories).map((file) => ({
  cover: file.replace(/\.md$/, ".webp"),
  slug: /^slug: "?([a-z0-9-]+)"?$/m.exec(
    readFileSync(stories + file, "utf8"),
  )[1],
}));
const pages = readdirSync(assets, { recursive: true }).filter((path) =>
  path.endsWith(".html"),
);

test("the deployment has no Worker code or bindings to bill", () => {
  const config = JSON.parse(readFileSync(build + "worker.config.json", "utf8"));
  assert.equal(config.manifest?.mainModule, undefined);
  assert.equal(existsSync(build + "bundle"), false);
  assert.deepEqual(Object.keys(config.env), ["ASSETS"]);
  assert.equal(config.assets.notFoundHandling, "404-page");
  assert.deepEqual(config.domains, ["kersialnatour.com"]);
  assert.equal(config.workersDev, false);
});

test("pages are Arabic, canonical and fit the security policy", () => {
  assert.ok(pages.length >= 9);
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /lang="ar-LB" dir="rtl"/, page);
    assert.match(
      html,
      /rel="canonical" href="https:\/\/kersialnatour\.com|noindex/,
      page,
    );
    assert.doesNotMatch(
      html,
      /googlesyndication|<iframe|<style| style="/,
      page,
    );
    // Nothing from Google may be in the page itself: consent comes first.
    assert.doesNotMatch(html, /googletagmanager|google-analytics\.com/, page);
    assert.equal(html.match(/data-consent(?=[ >])/g)?.length, 1, page);
    assert.equal(html.match(/data-consent-settings/g)?.length, 1, page);
    assert.match(html, /data-choice="granted"[^]*data-choice="denied"/, page);
    for (const [tag] of html.matchAll(/<script[^>]*>/g))
      assert.match(tag, / src="\/|application\/ld\+json/, page);
  }
});

test("only published episodes and covers ship", () => {
  const slugs = published.map(({ slug }) => slug).sort();
  assert.deepEqual(readdirSync(assets + "episodes").sort(), slugs);
  const covers = readdirSync(assets + "media").filter((file) =>
    /^s\d\d-/.test(file),
  );
  assert.deepEqual(covers.sort(), published.map(({ cover }) => cover).sort());
  const listed = [...read("sitemap.xml").matchAll(/\/episodes\/([^/]+)\//g)];
  assert.deepEqual(listed.map(([, slug]) => slug).sort(), slugs);
  for (const slug of slugs)
    assert.match(read(`episodes/${slug}/index.html`), /"@type":"VideoObject"/);
  assert.match(
    read("robots.txt"),
    /^Sitemap: https:\/\/kersialnatour\.com\/sitemap\.xml$/m,
  );
});
