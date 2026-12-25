import { test, expect } from "@playwright/test";

const PAGES = [
  { label: "English", lang: "en", home: "/", path: "/privacy/", heading: "Privacy Policy", footerLabel: "Privacy" },
  { label: "Spanish", lang: "es", home: "/es/", path: "/es/privacy/", heading: "Política de Privacidad", footerLabel: "Privacidad" },
] as const;

const SECTION_COUNT = 9;
const PRIVACY_EMAIL = "privacy@polinom.io";
const LEGAL_REPRESENTATIVE = "Mario Andrés Espinoza Soto";

for (const { label, lang, home, path, heading, footerLabel } of PAGES) {
  test.describe(`Privacy policy — ${label}`, () => {
    test("renders in its language with every section", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("main h1")).toHaveText(heading);
      await expect(page.locator("main h2")).toHaveCount(SECTION_COUNT);
    });

    test("describes only processing the site does today", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("main")).not.toContainText(/calendly|google analytics|banner|aviso/i);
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

    test("identifies the data controller (Ley 21.719 art. 14 ter)", async ({ page }) => {
      await page.goto(path);
      const policy = page.locator("main");
      await expect(policy).toContainText("Polinom.io SpA");
      await expect(policy).toContainText("78.503.519-4");
      await expect(policy).toContainText("Peñalolén");
      await expect(policy.locator(`a[href="mailto:${PRIVACY_EMAIL}"]`)).not.toHaveCount(0);
    });

    test("names the legal representative", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("main")).toContainText(LEGAL_REPRESENTATIVE);
    });

    test("lists the art. 4 rights, the deadlines and the complaint route", async ({ page }) => {
      await page.goto(path);
      const policy = page.locator("main");
      const rights =
        lang === "en"
          ? ["access", "rectif", "erasure", "object", "portability", "temporary block"]
          : ["acceder", "rectific", "suprim", "oponerte", "portabilidad", "bloqueo temporal"];
      for (const right of rights) await expect(policy).toContainText(new RegExp(right, "i"));
      await expect(policy).toContainText("30");
      await expect(policy).toContainText(/Agencia de Protección de Datos Personales/);
    });

    test("discloses the only third-party cookie and local storage", async ({ page }) => {
      await page.goto(path);
      const policy = page.locator("main");
      await expect(policy).toContainText("cf_clearance");
      await expect(policy).toContainText(/30 minutes|30 minutos/);
      await expect(policy).toContainText(/local storage|almacenamiento local/i);
    });

    test("states the legal basis and retention of each activity (#20)", async ({ page }) => {
      await page.goto(path);
      const basis = page.locator("main p", { hasText: /legal basis|base legal/i });
      await expect(basis).toHaveCount(1);
      await expect(basis).not.toContainText("[[TODO");
      await expect(basis).toContainText(/pre-contractual|precontractuales/i);
      await expect(basis).toContainText(/legitimate interest|interés legítimo/i);
      await expect(basis).toContainText(/2 years|2 años/);
      await expect(basis).toContainText(/30 minutes|30 minutos/);
      await expect(basis).toContainText(/local storage|almacenamiento local/i);
    });

    test("states the policy version", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("main")).toContainText(/Version 2|Versión 2/);
    });

    // Blocks merge and deploy (Playwright runs in the required check and before
    // the Pages deploy) until every pending legal definition is filled in.
    test("has no pending placeholders", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("main")).not.toContainText("[[TODO");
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
