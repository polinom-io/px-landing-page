import { test, expect } from "@playwright/test";
import { boundingBoxOf } from "./support/boundingBoxOf";

// The Process section lists its steps with the px-ds Steps component, side by side from 768px.
const LOCALES = [
  { path: "/", label: "Process", titles: ["Scope", "Assess", "Remediate", "Verify"] },
  { path: "/es/", label: "Proceso", titles: ["Alcance", "Evaluación", "Remediación", "Verificación"] },
] as const;

for (const { path, label, titles } of LOCALES) {
  test.describe(`Process steps — ${path}`, () => {
    test("uses one px-ds Steps list in a row, named after the section", async ({ page }) => {
      await page.goto(path);
      const list = page.locator("#process ol.px-steps.px-steps--row");
      await expect(list).toHaveCount(1);
      await expect(list).toHaveAttribute("aria-label", label);
    });

    test("shows the four steps numbered 01 to 04 with title and text", async ({ page }) => {
      await page.goto(path);
      const items = page.locator("#process .px-steps__item");
      await expect(items).toHaveCount(titles.length);
      await expect(items.locator(".px-steps__label")).toHaveText(["01", "02", "03", "04"]);
      await expect(items.locator(".px-steps__title")).toHaveText([...titles]);
      for (const text of await items.locator(".px-steps__text").all()) {
        await expect(text).not.toBeEmpty();
      }
    });

    test("divides the steps with px-ds dividers", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("#process ol.px-steps.px-steps--divided")).toHaveCount(1);
    });

    test("keeps no local step markup", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("#process .process-list, #process .step")).toHaveCount(0);
    });
  });
}

test("the steps sit side by side at 1280px and stack on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const items = page.locator("#process .px-steps__item");
  const tops = async () => Promise.all((await items.all()).map(async (item) => (await boundingBoxOf(item)).y));
  expect(new Set(await tops()).size).toBe(1);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(new Set(await tops()).size).toBe(4);
});

test("from 768px the dividers are vertical lines between the steps", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const items = page.locator("#process .px-steps__item");
  const leftBorder = (index: number) =>
    items.nth(index).evaluate((item) => getComputedStyle(item).borderLeftStyle);
  expect(await leftBorder(0)).toBe("none");
  for (const index of [1, 2, 3]) {
    expect(await leftBorder(index)).toBe("solid");
  }
});
