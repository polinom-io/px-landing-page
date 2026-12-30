import { test, expect } from "@playwright/test";
import { boundingBoxOf } from "./support/boundingBoxOf";

// The wordmark and the page controls keep a gutter from the viewport edge at narrow widths.
const PAGES = [
  { label: "English", path: "/" },
  { label: "Spanish", path: "/es/" },
];

// A phone-sized viewport (below the SiteHeader's 768px breakpoint)
// and a viewport just under the site's 1200px content max-width, to confirm
// the fix holds generally rather than at one specific pixel width.
const NARROW_VIEWPORTS = [
  { label: "mobile", width: 375, height: 812 },
  { label: "narrow desktop", width: 900, height: 800 },
];

const MIN_HEADER_INSET_PX = 16;

for (const { label: pageLabel, path } of PAGES) {
  test.describe(`Header spacing — ${pageLabel}`, () => {
    for (const { label: viewportLabel, width, height } of NARROW_VIEWPORTS) {
      test(`wordmark and header actions keep a margin from the viewport edge (${viewportLabel}, ${width}px)`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height });
        await page.goto(path);

        const wordmark = page.locator(".wordmark").first();
        const actions = page.locator(".px-siteheader__actions");

        const wordmarkBox = await boundingBoxOf(wordmark);
        const toggleBox = await boundingBoxOf(actions);

        expect(wordmarkBox.x).toBeGreaterThanOrEqual(MIN_HEADER_INSET_PX);

        const toggleRightInset = width - (toggleBox.x + toggleBox.width);
        expect(toggleRightInset).toBeGreaterThanOrEqual(MIN_HEADER_INSET_PX);
      });
    }

    test("no horizontal overflow on mobile", async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(path);

      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));

      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    });

    test("nav links collapse on a phone but header controls stay reachable", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(path);

      await expect(page.locator(".px-siteheader__nav")).toBeHidden();
      await expect(page.locator("a.px-langtoggle")).toBeVisible();
      await expect(page.locator("header button.px-themetoggle")).toBeVisible();
    });
  });
}
