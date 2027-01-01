import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://kersialnatour.com",
  // Every page is built ahead of time, so the deployment has no Worker code to
  // invoke or bill. Setting `prerender = false` on a page brings billing back.
  output: "static",
  publicDir:
    process.env.KERSI_PREVIEW === "1" ? "./.preview-public" : "./public",
  adapter: cloudflare({ imageService: "passthrough" }),
  integrations: [mdx()],
  session: false,
  devToolbar: { enabled: false },
  trailingSlash: "always",
  // The Content-Security-Policy in public/_headers allows no inline code.
  build: { inlineStylesheets: "never" },
  vite: { build: { assetsInlineLimit: 0 } },
});
