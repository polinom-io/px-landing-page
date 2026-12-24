# px-landing-page

The public website of Polinom.io (polinom.io): a static Astro site in English and Spanish, deployed to GitHub Pages. It is a public repository.

## 1. Shared context

1.1 Polinom.io rules are synced into `.ai/` and edited centrally, not here. The context sync rewrites the block below from the files it copied; don't edit inside it.

<!-- px-ai-index:start. Managed by the Polinom.io context sync from each file's trigger; don't edit inside. -->
<!-- px-ai-index:end -->

## 2. Agent autonomy

2.1 Highest autonomy level for agents in this repo: level 2 (a human approves each output before it is used). The levels and their limits are in `.ai/engineering/ai-agents.md`, section 6.

## 3. Commands

3.1 Node is pinned in `.nvmrc` and pnpm in `package.json` (`packageManager`).

3.1.1 Install: `pnpm install --frozen-lockfile`. `@polinom-io/px-ds-react` comes from GitHub Packages; see the README, "Local development", for the one-command install that grants and removes `read:packages`.

3.1.2 Type check: `pnpm check`.

3.1.3 Build: `pnpm build` (static output in `dist/`); preview with `pnpm preview`.

3.1.4 Browser tests: `pnpm test` (Playwright, against the built site).

3.1.5 Content and style checks: `pnpm check-locales`, `pnpm check-i18n-keys`, `pnpm check-design-tokens`.

## 4. Architecture

4.1 `src/pages/` holds the routes: English at `/`, Spanish under `/es/`, each rendering shared components with a `lang` prop.

4.2 `src/components/` holds one Astro component per home section, plus the header, footer, blog and legal pages. UI pieces come from `@polinom-io/px-ds-react` and render to static HTML; no React runtime ships to the browser unless a component is hydrated.

4.3 `src/i18n/en.json` and `es.json` hold every string; `src/i18n/ui.ts` gives `t()` and `useDictionary()`.

4.4 `src/styles/global.css` holds the site's own styles, built only from px-ds tokens.

4.5 `scripts/` holds the Python checks CI runs; `tests/` holds the Playwright specs.

## 5. Rules

5.1 Public repository: nothing internal goes into code, commits, issues or PRs (accounts, people, infrastructure, risks, private repositories).

5.2 Prefer a px-ds component over local markup. When px-ds lacks a component or an option, ask px-ds for it instead of building a local copy.

5.3 Styles use px-ds tokens only; `scripts/check_design_tokens.py` fails CI on literal values.

5.4 Every string exists in both `en.json` and `es.json`, with the same keys.

5.5 px-ds logo files are trademarks with provenance metadata: import them as files and never inline, edit, resize or re-encode them.

5.6 No third-party scripts, fonts, trackers or requests at runtime.

5.7 Write the Playwright test first and see it fail before the change.
