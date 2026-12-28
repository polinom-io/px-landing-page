import { expect, test } from "@playwright/test";
import { boundingBoxOf } from "./support/boundingBoxOf";

for (const path of ["/", "/es/"]) {
  test.describe(`px-ds components — ${path}`, () => {
    test("services render as five px-ds Cards with exponent chips", async ({ page }) => {
      await page.goto(path);
      const cards = page.locator("#services .px-card");
      await expect(cards).toHaveCount(5);
      await expect(cards.locator(".px-card__exp")).toHaveCount(5);
      await expect(cards.locator("h3.px-card__title")).toHaveCount(5);
      await expect(page.locator(".term-card")).toHaveCount(0);
    });

    test("the hero uses the px-ds CurveDivider, hidden from assistive tech", async ({ page }) => {
      await page.goto(path);
      const curve = page.locator(".px-curve svg");
      await expect(curve).toHaveCount(1);
      await expect(curve).toHaveAttribute("aria-hidden", "true");
      await expect(page.locator(".curve-divider")).toHaveCount(0);
    });
  });
}

test("the curve's end dot stays inside the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const dot = page.locator(".px-curve circle").last();
  const box = await boundingBoxOf(dot);
  // px-ds draws the end dot at cx=1196 r=4.5 in a 1200-wide viewBox, so at full
  // bleed it reaches ~0.5px past the edge; anything beyond 1px is a real clip.
  expect(box.x + box.width).toBeLessThanOrEqual(1281);
});

test.describe("Service cards with links", () => {
  for (const path of ["/", "/es/"]) {
    test(`links sit inline in the body px-ds Card renders on ${path}`, async ({ page }) => {
      await page.goto(path);
      const bodies = await page
        .locator("#services .px-card")
        .evaluateAll((cards) => cards.map((card) => card.querySelectorAll(".px-card__body").length));
      // Card (px-ds 1.1.1+) wraps mixed children in exactly one body; no local wrapper.
      for (const count of bodies) expect(count).toBe(1);
      const linkParents = await page
        .locator("#services .px-card a")
        .evaluateAll((links) => links.map((link) => link.closest(".px-card__body")?.tagName ?? ""));
      expect(linkParents.length).toBeGreaterThan(0);
      for (const tagName of linkParents) expect(tagName).toBe("DIV");
    });
  }
});

test.describe("Calls to action use the px-ds Button", () => {
  const CASES = [
    { path: "/", selector: ".hero .cta-row a", variants: ["primary", "secondary"] },
    { path: "/es/", selector: ".hero .cta-row a", variants: ["primary", "secondary"] },
    { path: "/", selector: "#contact a.px-btn", variants: ["primary"] },
    { path: "/404.html", selector: ".px-emptystate a.px-btn", variants: ["primary"] },
  ];
  for (const { path, selector, variants } of CASES) {
    test(`${selector} on ${path} renders px-ds Button links`, async ({ page }) => {
      await page.goto(path);
      const classes = await page.locator(selector).evaluateAll((links) => links.map((link) => link.className));
      expect(classes).toHaveLength(variants.length);
      variants.forEach((variant, index) => {
        expect(classes[index]).toContain(`px-btn--${variant}`);
      });
    });
  }

  test("no local .btn classes remain", async ({ page }) => {
    for (const path of ["/", "/es/", "/404.html"]) {
      await page.goto(path);
      await expect(page.locator(".btn, .btn-primary, .btn-ghost")).toHaveCount(0);
    }
  });
});
