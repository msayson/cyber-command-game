## Rules for the agent

- Work on one phase of `PLAN.md` at a time. Do not start the next or add features outside it. If it is wrong or unclear, stop and ask.
- `src/sim` is pure TypeScript: no React, DOM, `Date.now()` or `Math.random()`. The same seed, choices and content version always give the same result.
- Game text and effects live in `src/content`; tunable numbers in `src/sim/balance.ts`.
- Event files are plain data with no functions, following "Content architecture" in `PLAN.md`. Each must pass validation; invalid content fails the build.
- Events never refer to other events. They affect each other only through shared state and facts.
- Never rename or reuse a committed event, choice or fact ID.
- Ask before adding a condition type, effect type or custom handler.
- Never weaken a test to hide a problem.
- Do not edit text marked `status: "final"`; it is human-written.
- Use fictional organizations and people. Describe attacks at management level, with no working attack instructions.
- Before saying a phase is done, run `npm run check` and play the game in a browser through Playwright.
- Commit subjects name the main functional or structural change in under 72 characters: no vague words ("Complete", "Implement", "Update", "Fix", "WIP"), test filenames or implementation trivia. Bodies may briefly summarize. Include the required Copilot co-author trailer.
