# Project overview

## 1. Product

1.1 The public website of Polinom.io, served at https://polinom.io in English and Spanish.

1.2 It presents the company's secure software services, explains how an engagement works and gives a way to get in touch. It also holds a blog and the privacy policy.

1.3 Company facts that may be published are in `.ai/company-public.md`.

## 2. Users

2.1 Companies looking for help to build or audit mobile and web software, reading in English or Spanish.

2.2 People who want to know how the site and the company handle their data.

## 3. Architecture

3.1 A static Astro site deployed to GitHub Pages and delivered through Cloudflare. It has no forms, user accounts or database.

3.2 Routes are in `src/pages/`: English at `/`, Spanish under `/es/`, sharing components that take a `lang` prop.

3.3 Interface strings are in `src/i18n/en.json` and `es.json`. Blog posts are MDX files in `src/content/blog/en/` and `es/`.

3.4 UI pieces and design tokens come from px-ds (`@polinom-io/px-ds-react`), rendered to static HTML at build time.

3.5 Commands, folder layout and code rules are in `AGENTS.md`; setup, checks and releases are in `README.md`.
