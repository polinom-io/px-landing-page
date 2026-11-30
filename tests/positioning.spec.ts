import { test, expect, type Page } from "@playwright/test";

interface LocaleCopy {
  label: string;
  path: string;
  heroTerms: RegExp[];
  serviceTitles: string[];
  footerTerm: RegExp;
  droppedClaims: RegExp;
  title: string;
  aiTerm: RegExp;
  replyTime: RegExp;
}

const AGENT_PROOF = [
  "https://github.com/polinom-io/px-repo-template-public/blob/main/AGENTS.md",
  "https://github.com/polinom-io/px-workflows-public/blob/main/.github/workflows/pr-standard.yml",
] as const;

const CSSLP_BADGE = "https://www.credly.com/badges/5be31b3b-2b21-4cd2-bc73-ac408b46d4f9";

const PROOF_REPOS = [
  "https://github.com/polinom-io/px-workflows-public",
  "https://github.com/polinom-io/px-repo-template-public",
] as const;

const LOCALES: LocaleCopy[] = [
  {
    label: "English",
    path: "/",
    heroTerms: [/secur/i, /audit/i, /mobile/i],
    serviceTitles: [
      "Secure SDLC Audits & Advisory",
      "Mobile App Audits",
      "Secure Mobile Development",
      "AI and Agentic Governance",
      "Repository & Pipeline Governance",
    ],
    footerTerm: /secure software/i,
    title: "Polinom.io — Secure software consultancy",
    aiTerm: /AI agent/i,
    replyTime: /within 2 business days.*start within two weeks/i,
    droppedClaims: /Data & AI|growth|revenue|machine learning|\bML\b/i,
  },
  {
    label: "Spanish",
    path: "/es/",
    heroTerms: [/segur/i, /auditor/i, /móvil/i],
    serviceTitles: [
      "Auditoría y Asesoría de SDLC Seguro",
      "Auditoría de Apps Móviles",
      "Desarrollo Móvil Seguro",
      "Gobierno de IA y Agentes",
      "Gobierno de Repositorios y Pipelines",
    ],
    footerTerm: /software seguro/i,
    title: "Polinom.io — Consultoría de software seguro",
    aiTerm: /agentes de IA/i,
    replyTime: /en 2 días hábiles.*comenzar dentro de dos semanas/i,
    droppedClaims: /Datos e IA|crecimiento|ingresos|machine learning|\bML\b/i,
  },
];

const metaDescription = (page: Page): Promise<string | null> =>
  page.locator('head meta[name="description"]').getAttribute("content");

for (const locale of LOCALES) {
  test.describe(`Positioning — ${locale.label}`, () => {
    test("hero states security, audit and mobile plainly", async ({ page }) => {
      await page.goto(locale.path);
      const hero = page.locator(".hero");
      for (const term of locale.heroTerms) await expect(hero).toContainText(term);
    });

    test("meta description states security, audit and mobile", async ({ page }) => {
      await page.goto(locale.path);
      const description = (await metaDescription(page)) ?? "";
      for (const term of locale.heroTerms) expect(description).toMatch(term);
    });

    test("page title names the positioning", async ({ page }) => {
      await page.goto(locale.path);
      await expect(page).toHaveTitle(locale.title);
    });

    test("meta description includes AI agent governance", async ({ page }) => {
      await page.goto(locale.path);
      expect((await metaDescription(page)) ?? "").toMatch(locale.aiTerm);
    });

    test("services list the five offers in order", async ({ page }) => {
      await page.goto(locale.path);
      await expect(page.locator("#services .px-card__title")).toHaveText(locale.serviceTitles);
    });

    test("governance service links the public repos as proof", async ({ page }) => {
      await page.goto(locale.path);
      for (const href of PROOF_REPOS) {
        await expect(page.locator(`#services a[href="${href}"]`)).toHaveCount(1);
      }
    });

    test("AI governance service links only existing public proof", async ({ page }) => {
      await page.goto(locale.path);
      for (const href of AGENT_PROOF) {
        await expect(page.locator(`#services a[href="${href}"]`)).toHaveCount(1);
      }
    });

    test("CSSLP links to its public verification", async ({ page }) => {
      await page.goto(locale.path);
      const badge = page.locator(`#approach a[href="${CSSLP_BADGE}"]`);
      await expect(badge).toHaveCount(1);
      await expect(badge).toContainText("CSSLP");
    });

    test("contact states the reply time", async ({ page }) => {
      await page.goto(locale.path);
      await expect(page.locator("#contact")).toContainText(locale.replyTime);
    });

    test("footer states the positioning", async ({ page }) => {
      await page.goto(locale.path);
      await expect(page.locator("footer")).toContainText(locale.footerTerm);
    });

    test("drops data and growth claims", async ({ page }) => {
      await page.goto(locale.path);
      await expect(page.locator("main")).not.toContainText(locale.droppedClaims);
      expect((await metaDescription(page)) ?? "").not.toMatch(locale.droppedClaims);
    });

    test("names Equifax only as the founder's past employer", async ({ page }) => {
      await page.goto(locale.path);
      const mentions = page.locator("main :text-matches('Equifax')");
      await expect(mentions).toHaveCount(1);
      await expect(page.locator("#approach")).toContainText("Equifax");
      await expect(page.locator("main img[alt*='Equifax' i]")).toHaveCount(0);
    });

    test("ties the stats to the practices on offer", async ({ page }) => {
      await page.goto(locale.path);
      await expect(page.locator(".stats-lead")).toBeVisible();
    });
  });
}
