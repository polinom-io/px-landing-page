# Polinom.io — landing page

A one-page site for Polinom.io, a technology consultancy, framed around solving
business growth as a polynomial equation: `P(business) = Strategy·x³ +
Engineering·x² + Data·x + Execution`. The four terms of that equation map
directly to the four service lines listed on the page.

Built with [Astro](https://astro.build) — static output, no client-side
framework runtime shipped to the browser.

## Structure

```
astro.config.mjs        Astro config: i18n locales/routing
src/
  layouts/Layout.astro   <head>, meta tags, theme pre-hydration script
  components/            One component per section (Hero, Approach, Services,
                          Process, Stats, Contact, Footer) + Header + HomePage
  i18n/
    en.json, es.json      Translation strings (nested JSON, one file per language)
    ui.ts                 useTranslations(lang) / useDictionary(lang) helpers
  pages/
    index.astro            English — served at /
    es/index.astro         Spanish — served at /es/
  styles/global.css       All styling: @font-face, light/dark theme tokens
public/fonts/            Self-hosted webfonts (see Fonts & licensing below)
scripts/                 Python validation scripts, run in CI (see below)
```

## Local development

Node version is pinned in `.nvmrc` (currently the latest Node.js LTS). If
you use [nvm](https://github.com/nvm-sh/nvm), run `nvm use` before the
commands below; CI reads the same file via `node-version-file`. The package
manager is pnpm, pinned in `package.json`'s `packageManager` field (run
`corepack enable` once if `pnpm` isn't installed).

The design system package `@polinom-io/px-ds-react` comes from GitHub
Packages, which requires authentication even for public packages. `.npmrc`
maps the `@polinom-io` scope to that registry and holds no credentials:
pnpm 12 reads credentials only from your user config (`~/.npmrc`), never
from the repo. Locally, pass your GitHub CLI token to pnpm per command
(below); no personal access token is needed. Classic tokens are refused by
the organization's token policy. CI and deploy write the workflow's
`GITHUB_TOKEN` (with `packages: read`) to the runner's `~/.npmrc`. The repository has Read access
in the package's "Manage Actions access" settings.

Reading packages needs the `read:packages` scope on your GitHub CLI token.
Grant it only for the command that installs, and remove it right after, even
if the install fails (the `;`); the second removal retries a failed one. Then
check with `gh auth status` that the scope is gone:

```bash
# once: append the line //npm.pkg.github.com/:_authToken=${NPM_TOKEN} to ~/.npmrc
# same for pnpm add / update:
gh auth refresh -h github.com -s read:packages \
  && NPM_TOKEN="$(gh auth token)" pnpm install; \
  gh auth refresh -h github.com -r read:packages \
  || gh auth refresh -h github.com -r read:packages
pnpm dev          # http://localhost:4321, live reload
pnpm build        # outputs static site to dist/
pnpm preview      # serve the dist/ build locally
pnpm check        # Astro/TypeScript diagnostics
pnpm check-html   # validate the HTML in dist/ (run pnpm build first)
```

## Design

The site uses the px-ds design system (`@polinom-io/px-ds-react`, theme `px`).

- **Tokens**: colours, type, spacing, radius, shadow and motion come from
  `@polinom-io/px-ds-react/tokens.css`. `scripts/check_design_tokens.py` fails
  CI on any literal value in `src/`. Layout sizes without a px-ds token yet live
  in one marked block at the top of `src/styles/global.css`, and the
  breakpoints are listed in its header comment.
- **Modes**: `<html data-theme="px">` always; light and dark follow the OS
  unless the header toggle sets `data-mode` (stored per browser under
  `px-mode`).
- **Type**: Atkinson Hyperlegible Next for headings and body, Hack for code and
  the equation. Both fonts ship with px-ds, licences included, and are
  self-hosted from the build output, with no third-party font requests.

## Internationalization

Supported languages: English (`src/i18n/en.json`) and Spanish
(`src/i18n/es.json`), using Astro's built-in i18n routing.

- English is the default locale and lives at `/`; Spanish lives at `/es/` —
  two genuinely separate static pages (`src/pages/index.astro` and
  `src/pages/es/index.astro`), both rendering the shared `HomePage.astro`
  with a different `lang` prop. No client-side fetch or DOM-swapping: the
  right language is in the HTML on first byte.
- The header's language switch is the px-ds `LanguageToggle`, a plain `<a>`
  to the same page in the other locale (`otherLang()` in `src/i18n/ui.ts`
  picks it) with `lang` and `hreflang` set. It shows the target's code
  ("EN"/"ES") and is read as the code plus the language's own name ("ES,
  Español"). It has no flag: a flag stands for a country, not a language.
- Components call `t("some.key")` (from `useTranslations(lang)`) for scalar
  strings, or `useDictionary(lang)` directly for structured/list data
  (`services.terms`, `process.steps`, `approach.card`, `stats.items`).
- `t()` falls back to the English value if a key is missing for the current
  language, so a partial translation degrades instead of breaking.

To add a language: copy `src/i18n/en.json` to `src/i18n/<code>.json`,
translate every value (keep the key structure identical), add `<code>` to
`locales` in `astro.config.mjs`, add it to the `dictionaries` map and
`languages` in `src/i18n/ui.ts`, and add `src/pages/<code>/index.astro`
(same two lines as `src/pages/es/index.astro`, with `lang="<code>"`).

## Validation

Two Python scripts (no Node dependency, since they only read files) back up
what TypeScript already checks structurally:

- `scripts/check_locales.py` — every `src/i18n/*.json` file must define
  exactly the same set of leaf keys (recursing into nested objects/arrays).
- `scripts/check_i18n_keys.py` — every `t("...")` call anywhere in
  `src/**/*.astro` must resolve to a key that actually exists in
  `src/i18n/en.json`.
- `scripts/check_design_tokens.py` — styles in `src/` use px-ds tokens, not
  literal colours, fonts, sizes, spacing, radius or shadows (layout block and
  `@media` breakpoints excepted). `--self-test` checks the rules themselves.

Run them with `pnpm check-locales` / `pnpm check-i18n-keys`, or
`python3 scripts/<name>.py` directly.

In CI and before a deploy they run, with the type check, browser tests and
build, in the "Validate types, locale files, build, and HTML" job, on the
pinned `ubuntu-26.04` runner image.

### Browser tests (`tests/`)

[Playwright](https://playwright.dev) tests in `tests/` cover real rendered
layout — things `astro check` and the scripts above can't see, like whether
an element actually keeps a margin from the viewport edge at a given screen
size. `tests/header-responsive.spec.ts` covers the header specifically
(added after a real bug: `.nav`'s `padding: 1.1rem 0` was silently
overwriting `.wrap`'s horizontal padding in the cascade, leaving the header
flush against the edge on any screen narrower than ~1184px — masked on wide
desktop windows by unrelated `max-width` auto-centering math).

```bash
pnpm exec playwright install --with-deps chromium   # once, to fetch the browser
pnpm test
```

The suite drives its own dev server (`playwright.config.ts`'s `webServer`),
so `pnpm dev` doesn't need to be running first. One environment quirk:
`astro dev`/`astro preview` auto-detach into the background when Astro
detects an AI coding agent, which breaks Playwright's expectation that the
server command stays in the foreground — the config sets
`ASTRO_DEV_BACKGROUND=0` to opt out (documented for `astro dev`; `astro
preview` has the same behavior but no documented opt-out, which is why
tests run against the dev server rather than a production build).

## CI/CD

GitHub Actions runs every check; most jobs call the organization's shared
reusable workflows, pinned to a release by commit SHA.

1. `ci.yml`: on pull requests and pushes to `main`. Runs the shared
   Node CI (type check and build), the `.gitignore` check (its secret rules
   stay last, so no later rule can re-include a secret file) and the
   "Validate types, locale files, build, and HTML" job, which also runs the
   browser tests, the [validation scripts](#validation) and the HTML
   validator. A final gate job reports one check, `ci / gate`, that passes
   only when all of them passed.
2. `security.yml`: secret and dependency scanning on pull requests, pushes
   to `main` and weekly.
3. `pr-standard.yml`: checks that the pull request title is a Conventional
   Commit and that the description follows the pull request template.
4. `release.yml`: release-please and the GitHub Pages deploy (see
   [Versioning](#versioning)).
5. Dependabot (`.github/dependabot.yml`) opens weekly update PRs for the
   pinned actions and the pnpm dependencies.

Pull requests to `main` must pass the required checks and get a code owner
review before they merge. Pull requests opened by release-please skip the
shared checks unless a person pushes to them.
[`.github/CI_PROPOSAL.md`](.github/CI_PROPOSAL.md) keeps the original
proposal and its rationale.

## Versioning

Releases follow [Conventional Commits](https://www.conventionalcommits.org/)
through [release-please](https://github.com/googleapis/release-please), and the
site is deployed only when a release is created.

1. Every merge to `main` updates an open release PR with the next version and
   the `CHANGELOG.md` entry. Nothing is deployed yet.
2. Merging the release PR tags `vX.Y.Z`, creates the GitHub release and
   deploys the site to GitHub Pages (`.github/workflows/release.yml`).
3. `feat` bumps the minor version; `fix`, `perf`, `revert` and `build`
   (dependency upgrades such as px-ds) bump the patch version; a breaking
   change bumps the major version.
4. `docs`, `chore`, `ci`, `test`, `refactor` and `style` don't produce a
   release on their own; they ship with the next one.
5. To redeploy `main` without a release, run the workflow by hand:
   Actions → "Release and deploy" → Run workflow.
6. Never edit `CHANGELOG.md`, bump `package.json` or push tags by hand. To
   force a version, put `Release-As: x.y.z` in a commit body.

## Content

Marketing copy (stats, process steps, contact email) is placeholder text
standing in for real figures — swap in actual numbers, services, and contact
details before shipping.
