import { expect, test } from "@playwright/test";

// px-ds contract: the brand theme lives on data-theme="px" and the colour mode
// on data-mode. No data-mode means "follow the system".
test.describe("Theme and mode attributes", () => {
  for (const path of ["/", "/es/", "/blog/", "/privacy/"]) {
    test(`${path} always carries the px brand theme`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", "px");
    });
  }

  test("no mode attribute by default, so the system scheme applies", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveAttribute("data-mode", /.*/);
  });
});

test.describe("Mode toggle", () => {
  test("a stored override applies before scripts in the body run", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("px-mode", "dark"));
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "px");
    const scheme = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
    expect(scheme).toBe("dark");
  });

  test("a press sets the opposite of the mode shown and stores it", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const toggle = page.locator("header button.px-themetoggle");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");

    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => localStorage.getItem("px-mode"))).toBe("dark");

    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "px");
    expect(await page.evaluate(() => localStorage.getItem("px-mode"))).toBe("light");
  });

  test("an override is kept when the system scheme later matches it", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("px-mode", "dark"));
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
    expect(await page.evaluate(() => localStorage.getItem("px-mode"))).toBe("dark");
  });

  test("the light override wins over a dark system scheme", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("px-mode", "light"));
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
    const scheme = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
    expect(scheme).toBe("light");
  });
});

test.describe("px-ds ThemeToggle", () => {
  for (const { path, label } of [
    { path: "/", label: "Dark mode" },
    { path: "/es/", label: "Modo oscuro" },
  ]) {
    test(`${path} renders one px-ds ThemeToggle named "${label}"`, async ({ page }) => {
      await page.goto(path);
      const toggle = page.locator("header button.px-themetoggle[data-script='px-mode']");
      await expect(toggle).toHaveCount(1);
      await expect(toggle).toHaveAccessibleName(label);
    });
  }

  test("shows the system scheme as pressed on a dark system", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("header button.px-themetoggle")).toHaveAttribute("aria-pressed", "true");
  });

  test("runs without React in the browser and keeps no local toggle", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("header astro-island")).toHaveCount(0);
    await expect(page.locator("#themeToggle, .theme-toggle")).toHaveCount(0);
  });
});
