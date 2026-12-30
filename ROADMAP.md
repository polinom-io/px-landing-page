# px-landing-page roadmap

Planned initiatives, pilots and ideas for this repo. Rules: `.ai/engineering/development-workflow.md`, section 13.

## 0. About this roadmap

0.1 Scope: work that lands in this repo. This file holds the plan and the decision points; detailed progress lives in each tracking issue. Items start at `## 1.`, are only added at the end and are never renumbered.

0.2 Statuses. The list is closed: it changes only in the organization's shared engineering rules (13.3).

| Status | Meaning | Needs |
|---|---|---|
| `idea` | Written down; nobody has decided to do it | One line of scope |
| `planned` | The owner decided to do it; no work done yet | The owner's decision and a tracking issue |
| `active` | Work is under way | A merged PR or progress in the issue |
| `on-hold` | Work was done and then we chose to stop | The date, what is done and what it waits for |
| `done` | Finished | The date and a link to the result |
| `dropped` | Will not be done, or another item covers it | The date and the reason |

0.2.1 The tracking issue mirrors the status: `planned`, `active` and `on-hold` are open issues with the labels `roadmap` and `status: <status>`; `done` is closed as completed; `dropped` is closed as not planned. An `idea` needs no issue. When they differ, this file wins.

0.2.2 Blocked is a mark next to the status, for a `planned` or `active` item we want to go on with but someone must act first; if we chose to stop, it is `on-hold`, not blocked: a line `Blocked by: <action>, <who>, <YYYY-MM-DD>.` below the status line and the label `blocked` on the issue, always both.

0.3 External dependencies: none.

0.4 Delegation: an item belongs to the roadmap of the repo where the work lands, and its status is kept only there. A public repo never names a private one: a dependency on one is recorded only on the private side.

## 1. Remove the css-what overrides

Status: idea. Tracking: none yet.

1.1 Scope: drop the `css-select@6>css-what` and `svgo@4>css-what` overrides from `pnpm-workspace.yaml` (added in #96) once css-select and svgo accept css-what 8 in their own ranges.

## 2. Complete the privacy policy for Ley 21.719

Status: active. Tracking: [#117](https://github.com/polinom-io/px-landing-page/issues/117). Priority: high.
Blocked by: define the legal basis, retention periods and transfer safeguards, context owner, 2026-12-28.

2.1 Scope: controller identity (#19), legal basis and retention (#20), rights and complaint channel (#21), in both languages.

2.2 After #40 merges: move the policy to MDX (#41).

## 3. Fix the Safari repaint of a pinned light mode

Status: planned. Tracking: [#121](https://github.com/polinom-io/px-landing-page/issues/121). Priority: low.

3.1 Scope: reproduce Safari repainting a pinned light mode as dark on a dark system, find whether the cause is in this site or in px-ds, and fix it.
