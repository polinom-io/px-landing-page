import { test, expect } from "@playwright/test";

const PAGES = [
  { label: "English", lang: "en", home: "/", path: "/privacy/", heading: "Privacy Policy", footerLabel: "Privacy" },
  { label: "Spanish", lang: "es", home: "/es/", path: "/es/privacy/", heading: "Política de Privacidad", footerLabel: "Privacidad" },
] as const;

for (const { label, lang, home, path, heading, footerLabel } of PAGES) {
  test.describe(`Privacy policy — ${label}`, () => {
    test("renders in its language with every section", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("main h1")).toHaveText(heading);
      await expect(page.locator("main h2")).toHaveCount(4);
    });

    test("describes only processing the site does today", async ({ page }) => {
      await page.goto(path);
      const policy = page.locator("main");
      await expect(policy).not.toContainText(/calendly|google analytics|cookie|banner|aviso/i);
    });

    test("names the hosting and CDN providers and what they log", async ({ page }) => {
      await page.goto(path);
      const policy = page.locator("main");
      await expect(policy).toContainText("GitHub Pages");
      await expect(policy).toContainText("Cloudflare");
      await expect(policy).toContainText(/IP/);
      await expect(policy.locator('a[href="https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages#data-collection"]')).toHaveCount(1);
      await expect(policy.locator('a[href="https://www.cloudflare.com/privacypolicy/"]')).toHaveCount(1);
    });

    test("is linked from the footer of the home page", async ({ page }) => {
      await page.goto(home);
      const link = page.locator(`footer a[href="${path}"]`);
      await expect(link).toHaveText(footerLabel);
    });

    test("language toggle goes to the other language's policy", async ({ page }) => {
      await page.goto(path);
      const otherPath = lang === "en" ? "/es/privacy/" : "/privacy/";
      await expect(page.locator("a.px-langtoggle")).toHaveAttribute("href", otherPath);
    });
  });
}
