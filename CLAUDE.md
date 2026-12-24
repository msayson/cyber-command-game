## Rules for the agent

`CLAUDE.md` and `AGENTS.md` hold a copy of this section. Update both whenever it changes.

- Work on one phase at a time. Do not start the next one or add features outside this plan.
- `src/sim` is pure TypeScript: no React, no DOM, no `Date.now()`, no `Math.random()`.
- The same seed, choices and content version must always produce the same result.
- Game text and effects live in `src/content`. Tunable numbers live in `src/sim/balance.ts`.
- Event files are plain data with no functions. Follow "Content architecture" in `PLAN.md`.
- Every event file must pass validation. Invalid content fails the build.
- Events never refer to other events. They affect each other only through shared state and facts.
- Never rename or reuse an event, choice or fact ID once it has been committed.
- Ask before adding a condition type, effect type or custom handler.
- Never hide a problem by weakening a test. If the plan is wrong or unclear, stop and ask.
- Do not edit text marked `status: "final"`. Those lines are human-written.
- Use fictional organizations and people. Describe attacks at management level, with no working attack instructions.
- Before saying a phase is done, run `npm run check` and play the game in a browser through Playwright.
- Commit subjects must describe the high-level functional and structural changes; keep them under 72 characters and do not use vague subjects such as "Complete", "Implement", "Update", "Fix", or "WIP". Mention functional behavior and/or architectural structure, not test filenames or implementation trivia.
- Commit bodies may summarize the main functional and structural changes succinctly. Include the required Copilot co-author trailer.
