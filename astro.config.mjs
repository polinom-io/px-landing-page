import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://polinom.io",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  // One small stylesheet, inlined in each page: the first paint needs no extra
  // request, and the page still fits in the first round trip (13 KB gzip at most).
  build: { inlineStylesheets: "always" },
  // No syntax highlighting: Shiki writes theme colours inline, outside px-ds.
  // Code blocks are styled only with px-ds tokens (see .blog-post pre).
  markdown: { syntaxHighlight: false },
  integrations: [mdx(), react(), sitemap()],
});
