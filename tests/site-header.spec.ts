import { test, expect } from "@playwright/test";
import { boundingBoxOf } from "./support/boundingBoxOf";

// The header is the px-ds SiteHeader, static, contained in the content width, on the page surface.
const LOCALES = [
  { home: "/", navLabel: "Main", menuLabel: "Menu", blog: "/blog/" },
  { home: "/es/", navLabel: "Principal", menuLabel: "Menú", blog: "/es/blog/" },
] as const;

for (const { home, navLabel, menuLabel, blog } of LOCALES) {
  test.describe(`Site header — ${home}`, () => {
    test("is one px-ds SiteHeader, contained, on the page surface, without React", async ({ page }) => {
      await page.goto(home);
      await expect(page.locator("header.px-siteheader.px-siteheader--contained.px-siteheader--page")).toHaveCount(1);
      await expect(page.locator("header astro-island")).toHaveCount(0);
    });

    test("shows the wordmark linked home and a named navigation", async ({ page }) => {
      await page.goto(home);
      await expect(page.locator(`.px-siteheader__brand a[href="${home}"]`)).toHaveCount(1);
      await expect(page.getByRole("navigation", { name: navLabel })).toBeVisible();
      await expect(page.locator(".px-siteheader__link")).toHaveCount(5);
    });

    test("marks the blog link as the current page on the blog", async ({ page }) => {
      await page.goto(blog);
      await expect(page.locator(`.px-siteheader__link[href="${blog}"]`)).toHaveAttribute("aria-current", "page");
      await expect(page.locator(".px-siteheader__link[aria-current]")).toHaveCount(1);
    });

    test("opens and closes the links from a Menu button on a phone", async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(home);
      const button = page.locator(".px-siteheader__menubtn");
      await expect(button).toHaveText(menuLabel);
      const nav = page.locator(".px-siteheader__nav");
      await expect(nav).toBeHidden();
      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "true");
      await expect(nav).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(nav).toBeHidden();
      await expect(button).toBeFocused();
    });

    test("keeps the links visible on a phone without JavaScript", async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });
      const page = await context.newPage();
      await page.goto(home);
      await expect(page.locator(".px-siteheader__nav")).toBeVisible();
      await context.close();
    });
  });
}

test("the header content lines up with the page column on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const columnLeft = await page.locator(".wrap").first().evaluate((el) => {
    return el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft);
  });
  expect((await boundingBoxOf(page.locator(".px-siteheader__brand"))).x).toBe(columnLeft);
});
