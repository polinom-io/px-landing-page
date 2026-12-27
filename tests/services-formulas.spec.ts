import { test, expect } from "@playwright/test";
import { boundingBoxOf } from "./support/boundingBoxOf";

// px-landing-page#43: each Services card shows its own polynomial with the
// px-ds Formula component. The card exponent is only the card's order.
const LOCALES = [
  {
    path: "/",
    formulas: [
      "R = Threat · Vulnerability · Impact · (1 − Control)",
      "Gap = Controls in scope − Controls verified",
      "Escapes = Vulnerabilities found − Vulnerabilities fixed before release",
      "E = Permissions · Autonomy · Sensitivity · (1 − Review)",
      "Unsigned = Artifacts published − Artifacts signed and verified",
    ],
    heuristic: "Polinom.io heuristic",
  },
  {
    path: "/es/",
    formulas: [
      "R = Amenaza · Vulnerabilidad · Impacto · (1 − Control)",
      "Brecha = Controles en alcance − Controles verificados",
      "Fugas = Vulnerabilidades encontradas − Vulnerabilidades corregidas antes del lanzamiento",
      "E = Permisos · Autonomía · Sensibilidad · (1 − Revisión)",
      "Sin firmar = Artefactos publicados − Artefactos firmados y verificados",
    ],
    heuristic: "Heurística de Polinom.io",
  },
] as const;

for (const { path, formulas, heuristic } of LOCALES) {
  test.describe(`Services formulas — ${path}`, () => {
    test("each card shows its own formula, in order", async ({ page }) => {
      await page.goto(path);
      const cards = page.locator("#services .px-card");
      await expect(cards).toHaveCount(5);
      for (const [index, expected] of formulas.entries()) {
        const formula = cards.nth(index).locator(".px-formula");
        await expect(formula).toHaveCount(1);
        const [lhs, rhs] = expected.split(" = ");
        await expect(formula.locator(".px-formula__lhs")).toHaveText(lhs);
        await expect(formula.locator(".px-formula__equals")).toHaveText("=");
        await expect(formula.locator(".px-formula__rhs")).toHaveText(rhs);
      }
    });

    test("each formula has a spoken text alternative", async ({ page }) => {
      await page.goto(path);
      const formulas = page.locator("#services .px-card [role='img']");
      await expect(formulas).toHaveCount(5);
      for (const formula of await formulas.all()) {
        expect((await formula.getAttribute("aria-label"))?.length ?? 0).toBeGreaterThan(10);
      }
    });

    test("each card names the basis of its formula; the AI one says it is a heuristic", async ({ page }) => {
      await page.goto(path);
      const bases = page.locator("#services .px-card .term-basis");
      await expect(bases).toHaveCount(5);
      await expect(bases.nth(3)).toContainText(heuristic);
    });
  });
}

// The two sides of each equation keep their columns: on a phone the right-hand side wraps,
// but every line of it stays to the right of the "=" (#43).
test("on a phone, each right-hand side wraps in its own column, right of the equals sign", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/es/");
  for (const formula of await page.locator("#services .px-formula").all()) {
    const lhs = await boundingBoxOf(formula.locator(".px-formula__lhs"));
    const equals = await boundingBoxOf(formula.locator(".px-formula__equals"));
    expect(lhs.x + lhs.width).toBeLessThanOrEqual(equals.x);
    for (const part of await formula.locator(".px-formula__part").all()) {
      const box = await boundingBoxOf(part);
      expect(box.x).toBeGreaterThanOrEqual(equals.x + equals.width);
    }
  }
});
