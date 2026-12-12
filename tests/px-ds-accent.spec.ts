import { expect, test } from "@playwright/test";

/**
 * px-ds 1.1.0 moved the primary action, link and focus ring colour to
 * #483F9F in light mode and #B7BBFF in dark mode. These checks pin the
 * upgrade so a later px-ds bump that changes the accent shows up as a
 * failing test, not as a silent visual change.
 */

const ACCENT = { light: "rgb(72, 63, 159)", dark: "rgb(183, 187, 255)" } as const;
const PAGES = ["/", "/es/"] as const;

for (const path of PAGES) {
  for (const mode of ["light", "dark"] as const) {
    test(`links and the focus ring use the px-ds 1.1.0 accent in ${mode} mode on ${path}`, async ({ page }) => {
      await page.addInitScript((value: string) => localStorage.setItem("px-mode", value), mode);
      await page.goto(path);
      const colours = await page.evaluate(() => {
        const probe = document.createElement("span");
        document.body.append(probe);
        const read = (token: string) => {
          probe.style.color = `var(${token})`;
          return getComputedStyle(probe).color;
        };
        const result = { link: read("--color-text-link"), focus: read("--color-focus-ring") };
        probe.remove();
        return result;
      });
      expect(colours.link).toBe(ACCENT[mode]);
      expect(colours.focus).toBe(ACCENT[mode]);
    });
  }
}
