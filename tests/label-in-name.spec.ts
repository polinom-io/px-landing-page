import { test, expect } from "@playwright/test";

/**
 * WCAG 2.5.3 (Label in Name): when a control has visible text and an
 * aria-label, the accessible name must start with the visible text, so
 * people using voice control can say what they see. Lighthouse flagged
 * the language toggle on `/es/` (issue #53).
 */

const PAGES = ["/", "/es/", "/blog/", "/es/blog/"];

for (const path of PAGES) {
  test(`accessible names start with the visible text on ${path}`, async ({ page }) => {
    await page.goto(path);
    const controls = page.locator("a[aria-label], button[aria-label]");
    const count = await controls.count();
    for (let index = 0; index < count; index += 1) {
      const control = controls.nth(index);
      // Text a sighted user reads, without decorative aria-hidden parts (the flag).
      const visibleText = await control.evaluate((element) => {
        const clone = element.cloneNode(true) as HTMLElement;
        clone.querySelectorAll("[aria-hidden='true']").forEach((hidden) => {
          hidden.remove();
        });
        return (clone.textContent ?? "").replace(/\s+/g, " ").trim();
      });
      if (visibleText === "") continue;
      const accessibleName = (await control.getAttribute("aria-label")) ?? "";
      expect(
        accessibleName.toLowerCase().startsWith(visibleText.toLowerCase()),
        `"${accessibleName}" should start with "${visibleText}"`,
      ).toBe(true);
    }
  });
}
