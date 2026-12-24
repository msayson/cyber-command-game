## Rules for the agent

Copy this section into `CLAUDE.md` and `AGENTS.md` during Phase 0.

- Work on one phase at a time. Do not start the next one or add features outside this plan.
- `src/sim` is pure TypeScript: no React, no DOM, no `Date.now()`, no `Math.random()`.
- The same seed and choices must always produce the same result.
- Game text and effects live in `src/content`. Tunable numbers live in `src/sim/balance.ts`.
- Every event file must pass schema validation. Invalid content fails the build.
- Never hide a problem by weakening a test. If the plan is wrong or unclear, stop and ask.
- Do not edit text marked `status: "final"`. Those lines are human-written.
- Use fictional organizations and people. Describe attacks at management level, with no working attack instructions.
- Before saying a phase is done, run `npm run check` and play the game in a browser through Playwright.

