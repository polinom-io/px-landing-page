import { test, expect } from "@playwright/test";

// The header's language switch is the px-ds LanguageToggle: a plain link to the same page in the
// other language, its visible code first in its accessible name, and no flag (a flag names a country).
const PAGES = [
  { path: "/", href: "/es/", lang: "es", code: "ES", name: "Español" },
  { path: "/es/", href: "/", lang: "en", code: "EN", name: "English" },
  { path: "/privacy/", href: "/es/privacy/", lang: "es", code: "ES", name: "Español" },
] as const;

for (const { path, href, lang, code, name } of PAGES) {
  test(`${path} links to the ${lang} page with the px-ds LanguageToggle`, async ({ page }) => {
    await page.goto(path);
    const toggle = page.locator("header a.px-langtoggle");
    await expect(toggle).toHaveCount(1);
    await expect(toggle).toHaveAttribute("href", href);
    await expect(toggle).toHaveAttribute("lang", lang);
    await expect(toggle).toHaveAttribute("hreflang", lang);
    // Chromium's computed name may have a space before the comma, from the hidden span.
    await expect(toggle).toHaveAccessibleName(new RegExp(`^${code}\\s?, ${name}$`));
    // The language name is read aloud but not drawn: px-ds clips it to a 1px box.
    const nameBox = await toggle.locator(".px-langtoggle__name").boundingBox();
    expect(nameBox?.width ?? 0).toBeLessThanOrEqual(1);
    await expect(toggle).toContainText(code);
    await expect(toggle.locator(".px-langtoggle__flag")).toHaveCount(0);
    await expect(page.locator(".lang-toggle, .lang-flag")).toHaveCount(0);
  });
}
