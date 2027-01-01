import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "kersi-alnatour",
    compatibilityDate: "2026-12-17",
    // A zone redirect sends www to this apex.
    domains: ["kersialnatour.com"],
    workersDev: false,
    previewUrls: false,
    assets: { notFoundHandling: "404-page" },
  },
});
