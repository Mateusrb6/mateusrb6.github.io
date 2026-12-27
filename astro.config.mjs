import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://mateusrb6.github.io",
  output: "static",
  devToolbar: {
    enabled: false,
  },
  // The CSP only allows scripts from 'self', so Astro must not inline small ones.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [sitemap()],
  markdown: {
    shikiConfig: {
      theme: "github-dark-default",
      wrap: true,
    },
  },
});
