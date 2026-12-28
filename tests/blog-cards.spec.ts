import { test, expect } from "@playwright/test";

// Each post on the blog index is a px-ds ArticleCard.
const INDEXES = ["/blog/", "/es/blog/"] as const;

for (const index of INDEXES) {
  test.describe(`Blog cards — ${index}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(index);
    });

    test("shows one px-ds ArticleCard per post, without React or local card styles", async ({ page }) => {
      await expect(page.locator(".blog-list > article.px-articlecard")).toHaveCount(2);
      await expect(page.locator("main astro-island")).toHaveCount(0);
      await expect(page.locator(".blog-card")).toHaveCount(0);
    });

    test("names the link after the post and keeps one link per card", async ({ page }) => {
      await expect(page.locator("article.px-articlecard")).toHaveCount(2);
      for (const card of await page.locator("article.px-articlecard").all()) {
        await expect(card.locator("a")).toHaveCount(1);
        await expect(card.locator("h2.px-articlecard__title a")).toHaveAttribute("href", new RegExp(`^${index}[\\w-]+/$`));
        await expect(card.locator(".px-articlecard__excerpt")).not.toBeEmpty();
      }
    });

    test("dates each post for machines and readers", async ({ page }) => {
      await expect(page.locator("article.px-articlecard")).toHaveCount(2);
      for (const time of await page.locator("article.px-articlecard time").all()) {
        await expect(time).toHaveAttribute("datetime", /^\d{4}-\d{2}-\d{2}$/);
        await expect(time).toHaveText(/\d{4}/);
      }
    });

    test("opens the post from anywhere on the card", async ({ page }) => {
      const card = page.locator("article.px-articlecard").first();
      const href = await card.locator("a").getAttribute("href");
      await card.locator(".px-articlecard__excerpt").click({ force: true });
      await expect(page).toHaveURL(new RegExp(`${href}$`));
    });
  });
}
