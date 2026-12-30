# px-landing-page

The public website of Polinom.io (polinom.io): a static Astro site in English and Spanish, deployed to GitHub Pages. It is a public repository.

## 1. Shared context

1.1 Polinom.io rules are synced into `.ai/` and edited centrally, not here. The context sync rewrites the block below from the files it copied; don't edit inside it.

<!-- px-ai-index:start. Managed by the Polinom.io context sync from each file's trigger; don't edit inside. -->
Always loaded (read them first if your harness has not):

1. `.ai/global.md`
2. `.ai/engineering/development-workflow.md`

Read on demand, when the trigger applies:

1. `.ai/engineering/tech-stacks/tech-stacks.md`: before writing or reviewing code.
2. `.ai/engineering/tech-stacks/node-typescript.md`: with `tech-stacks.md`, before writing or reviewing node-typescript code.
3. `.ai/engineering/tech-stacks/web.md`: with `tech-stacks.md`, before writing or reviewing web code.
4. `.ai/engineering/ux-ui.md`: before designing or changing screens, flows, UI copy, accessibility or analytics events.
5. `.ai/engineering/authentication.md`: before building sign-in, account recovery, passwords, sessions or admin access.
6. `.ai/engineering/ai-delegation.md`: before choosing a model, spawning subagents or handing work to another model or harness.
7. `.ai/engineering/testing-guidelines.md`: before writing tests or a PR test plan.
8. `.ai/glossary.md`: before translating or writing Spanish and English text with legal, tax or product terms.
9. `.ai/company-public.md`: before describing Polinom.io publicly.
10. `.ai/engineering/coding-standards.md`: before writing or reviewing code in any stack (secrets, dependencies, input and logging, design tokens, lint and format).
11. `.ai/engineering/architecture.md`: before designing or reviewing the structure of a product, API, mobile app or AI feature (AI agents: `ai-agents.md`), and before writing or changing an ADR.
12. `.ai/data-protection.md`: before handling personal or client data, choosing what goes into a prompt, or automating a browser. In private repos `data-and-security.md` adds the approved tools.
13. `.ai/engineering/security-baseline.md`: before touching auth, secrets, dependencies, CI permissions or personal data; in private repos together with `security-rules.md`.
14. `.ai/brand.md`: before customer-facing text, documents or visual design; in private repos together with `brand-internal.md`.
15. `.ai/engineering/cloud-providers/aws-guidance.md`: before AWS work; in private repos together with `aws.md`.
16. `.ai/engineering/ai-agents.md`: before building, configuring or running an AI agent, adding a RAG index, proposing a learning for shared context, or running an agent above level 2 (section 6, autonomy).
17. `.ai/engineering/documentation.md`: before creating or restructuring a document, README or context file.
18. `.ai/engineering/setup.md`: before creating a repo, changing its standard files (README, `.gitignore`, CODEOWNERS, AGENTS.md, `.ai/`), setting up commit signing or using Claude Code in an IDE.
19. `.ai/engineering/ci-cd.md`: before adding or changing a workflow, a required check, a runner, a git hook, a release setup or a package.
20. `.ai/engineering/roadmap.md`: before adding or changing a roadmap item, a status, a priority or a `blocked` label, and before choosing the next task.
21. `.ai/intents/px-ds-adoption/intent.md`: no trigger yet; read it when its title applies.
22. `.ai/intents/px-ds-adoption/units.md`: no trigger yet; read it when its title applies.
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

3.1.6 Built HTML: `pnpm check-html`, after `pnpm build` (html-validate, rules in `.htmlvalidate.json`).

3.1.7 Lint: `pnpm lint` (Biome; the rules come from `@polinom-io/biome-config`, don't relax them here).

## 4. Architecture

4.1 `src/pages/` holds the routes: English at `/`, Spanish under `/es/`, each rendering shared components with a `lang` prop.

4.2 `src/components/` holds one Astro component per home section, plus the header, footer, blog and legal pages. UI pieces come from `@polinom-io/px-ds-react` and render to static HTML; no React runtime ships to the browser unless a component is hydrated.

4.3 `src/i18n/en.json` and `es.json` hold every string; `src/i18n/ui.ts` gives `t()` and `getDictionary()`.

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
