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
- The Content-Security-Policy allows only this site's own files and the YouTube player, which loads after a click. Turning on ads means adding Google's sources to it.

## License

The code is MIT. The stories, artwork, name and logo are not: see [LICENSE](LICENSE).
