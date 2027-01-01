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
  const folders = readdirSync(assets + "episodes").filter(
    (name) => name !== "index.html",
  );
  assert.deepEqual(folders.sort(), slugs);
  for (const file of readdirSync(assets + "media/og"))
    assert.ok(pages.some((page) => page.includes(`/${file.slice(0, -4)}/`)));
  const covers = readdirSync(assets + "media").filter((file) =>
    /^s\d\d-/.test(file),
  );
  assert.deepEqual(covers.sort(), published.map(({ cover }) => cover).sort());
  const scenes = readdirSync(assets + "media/scenes").map((file) =>
    file.replace(/-\d+\.webp$/, ""),
  );
  assert.ok(scenes.length);
  for (const slug of scenes)
    assert.ok(
      pages.some((page) => page.endsWith(`/${slug}/index.html`)),
      slug,
    );
  const listed = [
    ...read("sitemap.xml").matchAll(/\/episodes\/([a-z0-9-]+)\//g),
  ];
  assert.deepEqual(listed.map(([, slug]) => slug).sort(), slugs);
  for (const slug of slugs)
    assert.doesNotMatch(
      read(`episodes/${slug}/index.html`),
      new RegExp(`class="episode-card"[^>]*> *<a href="/episodes/${slug}/"`),
    );
  assert.match(
    read("robots.txt"),
    /^Sitemap: https:\/\/kersialnatour\.com\/sitemap\.xml$/m,
  );
});

const indexed = pages.filter((page) => !read(page).includes("noindex"));
const address = (page) =>
  "https://kersialnatour.com/" + page.replace(/index\.html$/, "");
const meta = (html, name) =>
  new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`).exec(
    html,
  )?.[1];

test("every indexed page has its own title, description and schema", () => {
  const seen = new Set();
  for (const page of indexed) {
    const html = read(page);
    const title = /<title>([^<]+)</.exec(html)[1];
    const description = meta(html, "description");
    assert.doesNotMatch(html, /undefined/, page);
    for (const text of [title, description]) {
      assert.ok(text && !seen.has(text), `${page}: ${text}`);
      seen.add(text);
    }
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, page);
    assert.equal(meta(html, "og:url"), address(page));

    const graphs = [
      ...html.matchAll(
        /<script type="application\/ld\+json">(.*?)<\/script>/gs,
      ),
    ];
    assert.equal(graphs.length, 1, page);
    const nodes = JSON.parse(graphs[0][1])["@graph"];
    const ids = new Set(nodes.map((node) => node["@id"]));
    const types = nodes.map((node) => node["@type"]);
    assert.equal(ids.size, nodes.length, page);
    assert.deepEqual(types.slice(0, 2), ["Organization", "WebSite"]);
    JSON.stringify(nodes, (_, value) => {
      if (value?.["@id"] && Object.keys(value).length === 1)
        assert.ok(ids.has(value["@id"]), `${page}: ${value["@id"]}`);
      return value;
    });
    if (/^episodes\/./.test(page) && page !== "episodes/index.html")
      assert.deepEqual(types.slice(2), [
        "Article",
        "VideoObject",
        "BreadcrumbList",
      ]);
    if (/^blog\/./.test(page) && page !== "blog/index.html")
      assert.deepEqual(types.slice(2), ["BlogPosting", "BreadcrumbList"]);
  }
});

// Reads the size from a JPEG's start-of-frame marker.
const jpegSize = (path) => {
  const file = readFileSync(path);
  for (let at = 2; at < file.length; at += 2 + file.readUInt16BE(at + 2))
    if ([0xc0, 0xc1, 0xc2].includes(file[at + 1]))
      return [file.readUInt16BE(at + 7), file.readUInt16BE(at + 5)];
  return [];
};

test("links and share images exist", () => {
  for (const page of pages) {
    const html = read(page);
    const image = meta(html, "og:image").replace(
      "https://kersialnatour.com/",
      "",
    );
    assert.deepEqual(jpegSize(assets + image), [1200, 630], page);
    for (const [, path] of html.matchAll(/ (?:href|src)="(\/[^"#]*)/g)) {
      const file = path.endsWith("/") ? path + "index.html" : path;
      assert.ok(existsSync(assets + file), `${page} links to ${path}`);
    }
  }
});

test("the sitemap, feed and topics follow the released stories", () => {
  const sitemap = read("sitemap.xml");
  const listed = [...sitemap.matchAll(/<loc>([^<]+)</g)].map(([, url]) => url);
  assert.deepEqual(listed.sort(), indexed.map(address).sort());
  assert.equal(sitemap.match(/<video:video>/g).length, published.length);
  for (const [, date] of sitemap.matchAll(/<lastmod>([^<]+)</g))
    assert.ok(Date.parse(date) <= Date.now(), date);
  const feed = read("rss.xml");
  for (const { slug } of published)
    assert.ok(feed.includes(`/episodes/${slug}/</link>`), slug);
  for (const page of pages.filter((path) => path.startsWith("topics/")))
    assert.ok(read(page).match(/class="episode-card"/g).length >= 2, page);
});
