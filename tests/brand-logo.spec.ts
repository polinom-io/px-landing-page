import { test, expect, type Page } from "@playwright/test";

// The header and footer show the px-ds horizontal logo: the "-light" file on
// light backgrounds, the other on dark ones. Exactly one is visible per mode.
const AREAS = ["header.px-siteheader", "footer"] as const;

async function visibleLogoSources(page: Page, area: string): Promise<string[]> {
  const logos = page.locator(`${area} .wordmark img`);
  const sources: string[] = [];
  for (const logo of await logos.all()) {
    if (await logo.isVisible()) sources.push((await logo.getAttribute("src")) ?? "");
  }
  return sources;
}

for (const area of AREAS) {
  test.describe(`Brand logo — ${area}`, () => {
    test("light mode shows only the light-background logo, named Polinom.io", async ({ page }) => {
      await page.emulateMedia({ colorScheme: "light" });
      await page.goto("/");
      const sources = await visibleLogoSources(page, area);
      expect(sources).toHaveLength(1);
      expect(sources[0]).toMatch(/px-logo-horizontal-light\.[\w-]*\.?svg(\?[\w-]*)?$/);
      await expect(page.locator(`${area} .wordmark`)).toHaveAccessibleName("Polinom.io");
    });

    test("dark system scheme shows only the dark-background logo", async ({ page }) => {
      await page.emulateMedia({ colorScheme: "dark" });
      await page.goto("/");
      const sources = await visibleLogoSources(page, area);
      expect(sources).toHaveLength(1);
      expect(sources[0]).toMatch(/px-logo-horizontal\.[\w-]*\.?svg(\?[\w-]*)?$/);
    });

    test("a stored dark override wins over a light system scheme", async ({ page }) => {
      await page.emulateMedia({ colorScheme: "light" });
      await page.addInitScript(() => localStorage.setItem("px-mode", "dark"));
      await page.goto("/");
      const sources = await visibleLogoSources(page, area);
      expect(sources).toHaveLength(1);
      expect(sources[0]).toMatch(/px-logo-horizontal\.[\w-]*\.?svg(\?[\w-]*)?$/);
    });

    test("the logo is served first-party", async ({ page, request }) => {
      await page.goto("/");
      for (const src of await page.locator(`${area} .wordmark img`).evaluateAll((imgs) =>
        imgs.map((img) => img.getAttribute("src") ?? ""),
      )) {
        expect(src.startsWith("/"), `${src} is a same-origin path`).toBe(true);
        expect((await request.get(src)).status()).toBe(200);
      }
    });
  });
}
