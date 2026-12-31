import { test, expect } from "@playwright/test";

const PAGES = [
  { label: "English", lang: "en", home: "/", path: "/privacy/", heading: "Privacy Policy", footerLabel: "Privacy" },
  { label: "Spanish", lang: "es", home: "/es/", path: "/es/privacy/", heading: "Política de Privacidad", footerLabel: "Privacidad" },
] as const;

const SECTION_COUNT = 8;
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
      await expect(policy).toContainText("Av. Presidente Kennedy 7440, oficina 701, Vitacura");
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

    test("says the data is processed outside Chile", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("main")).toContainText(/outside Chile|fuera de Chile/);
    });

    test("describes the email provider generically", async ({ page }) => {
      await page.goto(path);
      const policy = page.locator("main");
      await expect(policy).not.toContainText(/google/i);
      await expect(policy).toContainText(/cloud email provider|proveedor de correo en la nube/);
    });

    test("states encryption and DNSSEC without version numbers", async ({ page }) => {
      await page.goto(path);
      const policy = page.locator("main");
      await expect(policy).not.toContainText(/TLS 1\.\d/);
      await expect(policy).toContainText(/HTTPS/);
      await expect(policy).toContainText(/DNSSEC/);
    });

    test("states the policy version", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("main")).toContainText(/Version 2|Versión 2/);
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
