import { test, expect } from "@playwright/test";

// The x⁰ card names the scanners the public shared workflows actually run.
for (const path of ["/", "/es/"]) {
  test(`the x⁰ card on ${path} names Betterleaks as the secret scanner`, async ({ page }) => {
    await page.goto(path);
    const services = page.locator("#services");
    await expect(services).toContainText("(Betterleaks)");
    await expect(services).not.toContainText(/gitleaks/i);
  });
}
