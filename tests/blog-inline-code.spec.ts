import { test, expect } from "@playwright/test";

const POSTS = ["/blog/building-in-public/", "/es/blog/building-in-public/"] as const;

for (const path of POSTS) {
  test.describe(`inline code in ${path}`, () => {
    test("every inline code element is the px-ds CodeBlock", async ({ page }) => {
      await page.goto(path);
      const codes = page.locator("article.blog-post code");
      expect(await codes.count()).toBeGreaterThan(0);
      await expect(page.locator("article.blog-post code:not(.px-code)")).toHaveCount(0);
    });

    test("markup inside inline code reads as text, escaped once", async ({ page }) => {
      await page.goto(path);
      const head = page.locator("article.blog-post code.px-code", { hasText: /^<head>$/ });
      await expect(head).toHaveCount(1);
      await expect(page.locator("article.blog-post code.px-code", { hasText: "&lt;" })).toHaveCount(0);
    });

    test("inline code sits on the sunken surface", async ({ page }) => {
      await page.goto(path);
      const code = page.locator("article.blog-post code.px-code").first();
      const background = await code.evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(background).not.toBe("rgba(0, 0, 0, 0)");
    });
  });
}
