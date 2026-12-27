import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const PAGES = ["index.html", "es/index.html", "blog/index.html", "privacy/index.html", "es/privacy/index.html"] as const;
const TEXT_FONT = /^\/_astro\/AtkinsonHyperlegibleNext-Var\.[\w-]+\.woff2$/;

// The dev server never emits the final CSS, so these checks read a real build.
test.describe("Critical request chain in the built site", () => {
  test.describe.configure({ mode: "default" });

  let outDir = "";

  test.beforeAll(() => {
    // Inside node_modules: ignored by git, and the build resolves its packages from there.
    outDir = mkdtempSync(join("node_modules", ".critical-requests-"));
    execFileSync("pnpm", ["exec", "astro", "build", "--outDir", outDir], { stdio: "pipe" });
  });

  test.afterAll(() => {
    if (outDir) rmSync(outDir, { recursive: true, force: true });
  });

  for (const file of PAGES) {
    test(`${file} carries its styles and preloads only the text font`, async ({ page }) => {
      await page.setContent(readFileSync(join(outDir, file), "utf8"), { waitUntil: "commit" });

      await expect(page.locator('link[rel="stylesheet"]')).toHaveCount(0);

      const preloads = page.locator('link[rel="preload"]');
      await expect(preloads).toHaveCount(1);
      await expect(preloads).toHaveAttribute("as", "font");
      await expect(preloads).toHaveAttribute("type", "font/woff2");
      // Fonts are always fetched in CORS mode: without this the browser downloads the file twice.
      await expect(preloads).toHaveAttribute("crossorigin", "");
      const href = (await preloads.getAttribute("href")) ?? "";
      expect(href).toMatch(TEXT_FONT);

      const inlineStyles = (await page.locator("style").allTextContents()).join("\n");
      expect(inlineStyles, "the preloaded file is the one @font-face uses").toContain(href);
    });
  }
});
