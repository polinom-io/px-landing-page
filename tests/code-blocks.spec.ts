import { expect, test, type Page } from "@playwright/test";

const POSTS = ["/blog/four-terms/", "/es/blog/four-terms/"] as const;

type Mode = "light" | "dark";

async function codeBlockColours(page: Page, path: string, mode: Mode) {
  await page.addInitScript((value: Mode) => localStorage.setItem("px-mode", value), mode);
  await page.goto(path);
  return page.locator(".blog-post pre").first().evaluate((pre) => {
    const token = pre.querySelector("span") ?? pre;
    return {
      background: getComputedStyle(pre).backgroundColor,
      text: getComputedStyle(token).color,
    };
  });
}

function luminance(rgb: string): number {
  const [r, g, b] = (rgb.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map((channel) => {
    const value = Number(channel) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

for (const path of POSTS) {
  test.describe(`Code blocks — ${path}`, () => {
    test("the block carries no inline colours, so only px-ds tokens colour it", async ({ page }) => {
      await page.goto(path);
      const inlineStyles = await page
        .locator(".blog-post pre, .blog-post pre *")
        .evaluateAll((nodes) => nodes.filter((node) => node.hasAttribute("style")).length);
      expect(inlineStyles).toBe(0);
    });

    test("the block follows the light mode", async ({ page }) => {
      const { background } = await codeBlockColours(page, path, "light");
      expect(luminance(background)).toBeGreaterThan(0.5);
    });

    test("the block follows the dark mode", async ({ page }) => {
      const { background } = await codeBlockColours(page, path, "dark");
      expect(luminance(background)).toBeLessThan(0.2);
    });

    for (const mode of ["light", "dark"] as const) {
      test(`the text keeps AA contrast in ${mode} mode`, async ({ page }) => {
        const { background, text } = await codeBlockColours(page, path, mode);
        expect(contrast(background, text)).toBeGreaterThanOrEqual(4.5);
      });
    }

    test("the system scheme applies when no mode is stored", async ({ page }) => {
      await page.emulateMedia({ colorScheme: "light" });
      await page.goto(path);
      const background = await page
        .locator(".blog-post pre")
        .first()
        .evaluate((pre) => getComputedStyle(pre).backgroundColor);
      expect(luminance(background)).toBeGreaterThan(0.5);
    });
  });
}
