# كرسي الناطور

The website of [Kersi Al Natour](https://www.youtube.com/@kersi.alnatour), short 3D stories in Lebanese Arabic: [kersialnatour.com](https://kersialnatour.com).

Built with [Astro](https://astro.build) and served by Cloudflare Workers Static Assets. Every page is built ahead of time. There is no Worker code, database or other binding, so a visit never uses a billed Worker request.

## Run it

Use the Node version in `.nvmrc` and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm preview
```

`pnpm run ci` runs the type check, format check, build and tests.

`pnpm dev` and `pnpm run assets` are for the channel's own Mac. They regenerate `public/media` from the original artwork, which is not in this repository, and need `cwebp` and `sips`.

## Publish

- **Episode:** add a Markdown file to `src/content/episodes/published/` with its public YouTube ID and release time. Run `pnpm run assets` to make its cover. Never commit an unreleased story: this repository is public.
- **Article:** add a Markdown or MDX file to `src/content/blog/`.

A push to `main` is checked, built and deployed by Cloudflare Workers Builds.

## Caching and security

`public/_headers` sets both.

- Styles, scripts and fonts have hashed names and are cached for a year. Images are cached for a day. Pages are checked against their ETag on each visit, so a new version appears at once.
- The Content-Security-Policy allows only this site's own files, the YouTube player, which loads after a click, and Google Analytics, which loads after consent. Turning on ads means adding Google's ad sources to it.

## Analytics and consent

`src/scripts/consent.ts` runs entirely in the browser, so every visitor gets the same cached page. It sets Google Consent Mode v2 to denied for all four signals. The Google tag loads only after a visitor accepts, and only on `kersialnatour.com`. Ad signals always stay denied. It also removes everything but `utm_` tags from the address, so no personal data in a link reaches Google. The Analytics property ignores duplicate on-page configuration, so options passed to `gtag("config")` have no effect.

Setting `KERSI_ADSENSE_ENABLED=true` removes this banner, its footer button and Google Analytics, so Google's certified consent message can take over without a second banner. Before turning ads on:

1. Publish the message in AdSense under Privacy & messaging, with consent mode on.
2. Load analytics from its [`CONSENT_MODE_DATA_READY`](https://developers.google.com/funding-choices/fc-api-docs) callback in place of this banner.
3. Point the footer button at `googlefc.showRevocationMessage()`.
4. Update the privacy page and the Content-Security-Policy.

## License

The code is MIT. The stories, artwork, name and logo are not: see [LICENSE](LICENSE).
