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
  // No syntax highlighting: Shiki writes theme colours inline, outside px-ds.
  // Code blocks are styled only with px-ds tokens (see .blog-post pre).
  markdown: { syntaxHighlight: false },
  integrations: [mdx(), react(), sitemap()],
});
