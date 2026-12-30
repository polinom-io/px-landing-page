import { test, expect } from "@playwright/test";

// Section headings use the px-ds SectionHead component: eyebrow, title and lead.
const HOME_SECTIONS = [
  { id: "approach", level: "h2" },
  { id: "services", level: "h2" },
  { id: "process", level: "h2" },
] as const;

for (const path of ["/", "/es/"]) {
  test.describe(`SectionHead — ${path}`, () => {
    for (const { id, level } of HOME_SECTIONS) {
      test(`#${id} uses one px-ds SectionHead with eyebrow, ${level} title and lead`, async ({ page }) => {
        await page.goto(path);
        const head = page.locator(`#${id} .px-sectionhead`);
        await expect(head).toHaveCount(1);
        await expect(head.locator(".px-sectionhead__eyebrow")).not.toBeEmpty();
        await expect(head.locator(`${level}.px-sectionhead__title`)).not.toBeEmpty();
        await expect(head.locator(".px-sectionhead__lead")).not.toBeEmpty();
      });
    }

    test("no section keeps the old local section head", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("main .section-head .eyebrow")).toHaveCount(0);
    });
  });
}

for (const path of ["/blog/", "/es/blog/"]) {
  test(`blog index ${path} heads the page with a px-ds SectionHead h1`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("main .px-sectionhead h1.px-sectionhead__title")).toHaveCount(1);
  });
}

test("the Approach lead keeps the CSSLP credential link", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#approach .px-sectionhead__lead a", { hasText: "CSSLP" })).toHaveCount(1);
});

// Anchor links scroll a section under the sticky header; its head must stay visible.
const VIEWPORTS = [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
] as const;

for (const viewport of VIEWPORTS) {
  for (const id of ["approach", "services", "process", "contact"]) {
    test(`navigating to #${id} at ${viewport.width}px leaves the section's first line below the sticky header`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/#${id}`);
      await page.waitForFunction(() => {
        const w = window as unknown as { lastY?: number; still?: number };
        const settled = w.lastY === scrollY;
        w.still = settled ? (w.still ?? 0) + 1 : 0;
        w.lastY = scrollY;
        return (w.still ?? 0) > 5;
      }, undefined, { polling: 50 });
      const headerBottom = await page.locator("header.px-siteheader").evaluate((el) => el.getBoundingClientRect().bottom);
      const firstLine = page.locator(`#${id} .px-sectionhead__eyebrow, #${id} h2`).first();
      const top = await firstLine.evaluate((el) => el.getBoundingClientRect().top);
      expect(top).toBeGreaterThanOrEqual(headerBottom);
    });
  }
}
