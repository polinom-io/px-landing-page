import { test, expect, type Page } from "@playwright/test";

const SITE_URL = "https://polinom.io";

const PAGES = [
  { label: "English", path: "/", lang: "en" },
  { label: "Spanish", path: "/es/", lang: "es" },
] as const;

async function headHref(page: Page, selector: string): Promise<string | null> {
  return page.locator(`head ${selector}`).getAttribute("href");
}

async function requiredHref(page: Page, selector: string): Promise<string> {
  const href = await headHref(page, selector);
  if (href === null) throw new Error(`no href on ${selector}`);
  return href;
}

for (const { label, path, lang } of PAGES) {
  test.describe(`Head metadata — ${label}`, () => {
    test("links the px-ds favicon set, served first-party", async ({ page, request }) => {
      await page.goto(path);
      const light = await requiredHref(page, 'link[rel="icon"][type="image/svg+xml"][media="(prefers-color-scheme: light)"]');
      const dark = await requiredHref(page, 'link[rel="icon"][type="image/svg+xml"][media="(prefers-color-scheme: dark)"]');
      const png = await requiredHref(page, 'link[rel="icon"][type="image/png"]');
      const touch = await requiredHref(page, 'link[rel="apple-touch-icon"]');
      expect(light).toMatch(/px-favicon-light\.[\w-]*\.?svg(\?[\w-]*)?$/);
      expect(dark).toMatch(/px-favicon\.[\w-]*\.?svg(\?[\w-]*)?$/);
      expect(png).toMatch(/px-profile-400\.[\w-]*\.?png(\?[\w-]*)?$/);
      expect(touch).toBe(png);
      for (const href of [light, dark, png]) {
        expect(href.startsWith("/"), `${href} is a same-origin path`).toBe(true);
        expect((await request.get(href)).status()).toBe(200);
      }
    });

    test("declares canonical and hreflang alternates on the production site", async ({ page }) => {
      await page.goto(path);
      expect(await headHref(page, 'link[rel="canonical"]')).toBe(`${SITE_URL}${path}`);
      expect(await headHref(page, 'link[hreflang="en"]')).toBe(`${SITE_URL}/`);
      expect(await headHref(page, 'link[hreflang="es"]')).toBe(`${SITE_URL}/es/`);
      expect(await headHref(page, 'link[hreflang="x-default"]')).toBe(`${SITE_URL}/`);
    });

    test("declares Open Graph and Twitter card tags", async ({ page }) => {
      await page.goto(path);
      const meta = (property: string) =>
        page.locator(`head meta[property="${property}"], head meta[name="${property}"]`).getAttribute("content");
      expect(await meta("og:image")).toMatch(new RegExp(`^${SITE_URL}/.*px-profile-wordmark-1024\\.[\\w-]*\\.?png(\\?[\\w-]*)?$`));
      expect(await meta("og:image:width")).toBe("1024");
      expect(await meta("og:image:height")).toBe("1024");
      expect(await meta("og:url")).toBe(`${SITE_URL}${path}`);
      expect(await meta("og:locale")).toBe(lang === "en" ? "en_US" : "es_CL");
      expect(await meta("og:title")).toBeTruthy();
      expect(await meta("og:description")).toBeTruthy();
      expect(await meta("twitter:card")).toBe("summary");
    });
  });
}

test.describe("Static assets", () => {
  test("serves /robots.txt", async ({ request }) => {
    expect((await request.get("/robots.txt")).status()).toBe(200);
  });

  test("robots.txt allows crawling", async ({ request }) => {
    const body = await (await request.get("/robots.txt")).text();
    expect(body).toContain("User-agent: *");
    expect(body).toContain("Allow: /");
  });
});

test.describe("404 page", () => {
  test("unknown paths render the not-found page with a link home", async ({ page }) => {
    const response = await page.goto("/this-page-does-not-exist/");
    expect(response?.status()).toBe(404);
    await expect(page.locator("main h1")).toHaveText("Page not found");
    await expect(page.locator('main a[href="/"]')).toBeVisible();
  });
});
