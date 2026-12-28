import { test, expect } from "@playwright/test";

// The 404 page's content is the px-ds EmptyState at page size.
test.describe("Not-found page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/404.html");
  });

  test("is one px-ds EmptyState at page size, without React", async ({ page }) => {
    await expect(page.locator("main .px-emptystate.px-emptystate--page")).toHaveCount(1);
    await expect(page.locator("main astro-island")).toHaveCount(0);
  });

  test("says what happened in the page heading and why below it", async ({ page }) => {
    await expect(page.locator("main h1.px-emptystate__title")).toHaveText("Page not found");
    await expect(page.locator("main .px-emptystate__text")).toHaveText("The page you're looking for doesn't exist or has moved.");
  });

  test("offers one way out, to the home page", async ({ page }) => {
    const action = page.locator("main .px-emptystate__actions a");
    await expect(action).toHaveCount(1);
    await expect(action).toHaveAttribute("href", "/");
  });

  test("keeps no local not-found styles", async ({ page }) => {
    await expect(page.locator(".not-found")).toHaveCount(0);
  });
});
