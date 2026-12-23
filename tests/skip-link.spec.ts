import { test, expect } from "@playwright/test";

// The skip link is the px-ds SkipLink: the first tab stop, shown only while focused,
// drawn above the sticky header, and it takes keyboard users past the header to <main>.
const PAGES = [
  { path: "/", text: "Skip to content" },
  { path: "/es/", text: "Saltar al contenido" },
  { path: "/blog/", text: "Skip to content" },
  { path: "/es/privacy/", text: "Saltar al contenido" },
] as const;

for (const { path, text } of PAGES) {
  test(`${path} starts with the px-ds skip link to the main content`, async ({ page }) => {
    await page.goto(path);
    const skip = page.locator("a.px-skiplink");
    await expect(skip).toHaveCount(1);
    await expect(skip).toHaveText(text);
    await expect(skip).toHaveAttribute("href", "#top");
    await expect(page.locator("main#top")).toHaveCount(1);
    await expect(page.locator(".skip-link")).toHaveCount(0);
  });
}

test("the skip link is hidden until focused, then shows above the header", async ({ page }) => {
  await page.goto("/es/");
  const skip = page.locator("a.px-skiplink");
  await expect(skip).not.toBeInViewport();

  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  const onTop = await skip.evaluate((el) => {
    const box = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
  });
  expect(onTop).toBe(true);
});

test("activating the skip link moves the next tab stop past the header", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#top$/);
  await page.keyboard.press("Tab");
  const inHeader = await page.evaluate(() => document.activeElement?.closest("header") !== null);
  expect(inHeader).toBe(false);
});
