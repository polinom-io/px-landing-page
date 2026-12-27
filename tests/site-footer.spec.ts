import { test, expect } from "@playwright/test";
import { boundingBoxOf } from "./support/boundingBoxOf";

// The footer is the px-ds SiteFooter, contained in the content width, on the page surface.
const LOCALES = [
  { home: "/", privacy: "/privacy/", privacyLabel: "Privacy" },
  { home: "/es/", privacy: "/es/privacy/", privacyLabel: "Privacidad" },
] as const;

for (const { home, privacy, privacyLabel } of LOCALES) {
  test.describe(`Site footer — ${home}`, () => {
    test("is one px-ds SiteFooter, contained, on the page surface", async ({ page }) => {
      await page.goto(home);
      await expect(page.locator("footer")).toHaveCount(1);
      await expect(page.locator("footer.px-sitefooter.px-sitefooter--contained.px-sitefooter--page")).toHaveCount(1);
    });

    test("shows the wordmark linked home, the privacy link and the legal line", async ({ page }) => {
      await page.goto(home);
      await expect(page.locator(`.px-sitefooter__brand a[href="${home}"]`)).toHaveCount(1);
      const link = page.locator(".px-sitefooter__nav a.px-sitefooter__link");
      await expect(link).toHaveText([privacyLabel]);
      await expect(link).toHaveAttribute("href", privacy);
      await expect(link).not.toHaveAttribute("aria-current", /.*/);
      await expect(page.locator(".px-sitefooter__legal")).not.toBeEmpty();
    });

    test("marks the privacy link as the current page on the privacy policy", async ({ page }) => {
      await page.goto(privacy);
      await expect(page.locator(".px-sitefooter__link")).toHaveAttribute("aria-current", "page");
    });

    test("keeps no local footer markup", async ({ page }) => {
      await page.goto(home);
      await expect(page.locator(".footer-row, .footer-links")).toHaveCount(0);
    });
  });
}

test("the footer content lines up with the page column on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const columnLeft = await page.locator(".wrap").first().evaluate((el) => {
    return el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft);
  });
  const brandLeft = (await boundingBoxOf(page.locator(".px-sitefooter__brand"))).x;
  expect(brandLeft).toBe(columnLeft);
});
