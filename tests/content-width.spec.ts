import { test, expect } from "@playwright/test";

// The site uses the px-ds content measure: --container-max (1200px) with --space-6 (24px) at each side.
const CONTAINER_MAX = 1200;
const SIDE_PADDING = 24;

const PAGES = ["/", "/es/"] as const;
const BOXES = [".hero-inner", ".wrap"] as const;

async function contentBox(page: import("@playwright/test").Page, selector: string) {
  return page.locator(selector).first().evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const left = rect.left + parseFloat(style.paddingLeft);
    const right = rect.right - parseFloat(style.paddingRight);
    return { left, width: right - left, outer: rect.width };
  });
}

for (const path of PAGES) {
  test.describe(`content width on ${path}`, () => {
    for (const selector of BOXES) {
      test(`${selector} spans the px-ds container on a wide screen`, async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(path);
        const box = await contentBox(page, selector);
        expect(box.outer).toBe(CONTAINER_MAX);
        expect(box.width).toBe(CONTAINER_MAX - 2 * SIDE_PADDING);
      });

      test(`${selector} keeps space-6 at each side on a phone`, async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(path);
        const box = await contentBox(page, selector);
        expect(box.left).toBe(SIDE_PADDING);
      });
    }
  });
}
