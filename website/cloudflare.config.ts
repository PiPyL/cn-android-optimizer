import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "cn-android-optimizer",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-12-25",
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      htmlHandling: "drop-trailing-slash",
      notFoundHandling: "404-page",
      runWorkerFirst: [
        "/*",
        "!/_next/*",
        "!/og/*",
        "!/icon.svg",
        "!/robots.txt",
        "!/sitemap.xml",
      ],
    },
    env: {
      ASSETS: bindings.assets(),
      WEB_ANALYTICS_TOKEN: bindings.text("719a306559df42a49acf77d6abcf2472"),
    },
  }),
});
