# px-landing-page roadmap

Planned initiatives, pilots and ideas for the Polinom.io website. Each item has a status (idea, proposed, active, done, dropped; rules in `.ai/engineering/engineering.md` section 13), a tracking issue and numbered steps. Detailed progress lives in the issue; this file holds the plan and the decision points.

## 1. Remove the css-what overrides

Status: idea. Tracking: none yet.

1.1 Scope: drop the `css-select@6>css-what` and `svgo@4>css-what` overrides from `pnpm-workspace.yaml` (added in #96) once css-select and svgo accept css-what 8 in their own ranges.
