import { test, expect } from "@playwright/test";

// The home page's contact block is the px-ds ContactPanel.
const HOMES = [
  { path: "/" },
  { path: "/es/" },
] as const;

for (const home of HOMES) {
  test.describe(`Contact panel — ${home.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(home.path);
    });

    test("is one px-ds ContactPanel inside #contact, without React or local styles", async ({ page }) => {
      await expect(page.locator("#contact .px-contactpanel")).toHaveCount(1);
      await expect(page.locator("#contact astro-island")).toHaveCount(0);
      await expect(page.locator(".contact-panel, .contact-details")).toHaveCount(0);
    });

    test("is a section named by its heading", async ({ page }) => {
      const title = await page.locator("#contact h2.px-contactpanel__title").innerText();
      await expect(page.getByRole("region", { name: title })).toHaveCount(1);
    });

    test("offers the address as a mail link, a note and one action", async ({ page }) => {
      const email = page.locator("#contact a.px-contactpanel__email");
      await expect(email).toHaveText("hello@polinom.io");
      await expect(email).toHaveAttribute("href", "mailto:hello@polinom.io");
      await expect(page.locator("#contact .px-contactpanel__note")).not.toBeEmpty();
      await expect(page.locator("#contact a.px-contactpanel__action")).toHaveAttribute("href", "mailto:hello@polinom.io");
    });

    test("fits a phone without horizontal overflow", async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    });
  });
}
