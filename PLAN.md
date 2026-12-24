# Cyber Command: Demo Build Plan

A six-month, choice-driven management RPG. The player is the new Chief Security Officer of the Highlands, on probation after the last one was fired. Every early choice about people and budget comes due in month 6.

**This plan covers a text-only browser version.** Map, art and PC packaging wait until real players want a second run.

## How to run this plan

You need Git, the current Node.js LTS release, and Claude Code (or Codex) in your IDE's terminal.

1. Create an empty folder, save this file in it as `PLAN.md`, and run `git init`.
2. Start the agent in that folder and paste:

   > Read PLAN.md in full. Do Phase 0 only. Run every check in its "Done when" list, show me the results, commit, then stop.

3. Review, then repeat with the next phase number. Use a fresh session for each phase.
4. After Phases 1 and 3, ask a second agent:

   > Review this repo against PLAN.md. List bugs, missing requirements and choices with one obviously best answer. Do not change any code.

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

## Stack

| Need | Choice |
|---|---|
| App | Vite, React, TypeScript in strict mode |
| Content validation | Zod |
| Rules tests | Vitest |
| Full playthrough tests | Playwright |
| Saves | Browser `localStorage`, with a version number |
| Backend, accounts, live AI | None |

```text
src/sim/        state, rules, seeded random numbers, balance.ts
src/content/    events, dialogue, characters, schema
src/ui/         React screens
scripts/        sim.ts (balance bots)
tests/          rules tests and browser playthroughs
```

Required commands: `npm run dev`, `npm run build`, `npm test`, `npm run e2e`, `npm run sim`, and `npm run check` (types, content, tests and build).

## Game design

### Turn loop

Briefing → events and choices → one private conversation → month-end results.

- In month 1 the player talks to all three teammates. In months 2-5 they pick **one**.
- Countdowns use in-game hours. There are no real-time timers.
- Show the likely trade-off before a choice, but not exact numbers.
- Each choice adds a cause to a log. The final review quotes that log.

### State

| Value | Range | Notes |
|---|---|---|
| Budget | Whole points | Always too small to cover everything |
| Public trust | 0-100 | Affects the final review |
| Player stress | 0-100 | Unlocks worse impulses |
| Sector security | Unknown, 1, 2, 3 | Hospitals, schools, government agencies |
| Teammate trust | 0-100 each | Falls when neglected |
| Teammate strain | 0-100 each | Rises with overuse |
| Teammate skill | 0-5 each | Response, outreach, analysis |

There is no revenue system in the demo.

### Team

- **Steve:** veteran incident lead. Dry, proud and tired. He carries every crisis and won't say when it is too much.
- **Nadia:** runs partner relations. Warm and politically sharp. She tells you what partners really think.
- **Tomas:** promising junior. Eager and anxious. He grows if trusted, and is shaken if blamed.

### Events (15)

| # | Month | Event | Core choice |
|---|---|---|---|
| 1 | 1 | Hospital ransomware on day one | Let Steve lead, take over, or coordinate as a team |
| 2 | 1 | Meet the team | What to ask; answers reveal sector security |
| 3 | 2 | Fund two of three | Hospital backups, school phishing defenses, or a deputy for Steve |
| 4 | 2 | A hospital pushes back | Insist, compromise, or send Nadia |
| 5 | 3 | Train Tomas? | A month away for later skill, or keep him working |
| 6 | 3 | Steve cancels his leave (only if Tomas trains) | Accept it, or make him rest |
| 7 | 4 | Benefits agency breach | Steve leads, Tomas leads, or both |
| 8 | 4 | The press asks who was at fault | Name the lead, take the blame, or defer |
| 9 | 5 | Your gap gets hit | Steve handles it, or pay for outside help |
| 10 | 5 | Steve has gone quiet | Spend your one conversation on him, or not |
| 11A | 6 | Steve resigns | See below |
| 11B | 6 | Steve stays; your weakest sector turns on you | Apologize, bargain, or push back |
| 12 | 6 | Probation review | Final verdict |
| 13-15 | 2-5 | Three filler events, two drawn by seed | Budget cut, vendor offer, good press |

For event 9, attack whichever sector went unfunded. If the deputy went unfunded, two smaller incidents land on the same weekend with nobody to cover.

### Steve's numbers

Start at strain 35, trust 40. Clamp both to 0-100.

| Choice | Strain | Trust |
|---|---|---|
| Event 1: Steve leads / you take over / team | +10 / 0 / +5 | +10 / -5 / +5 |
| Event 3: deputy funded / not funded | see next row | +5 / -10 |
| Each month 2-5 | +5, or -5 from month 3 with a deputy | 0 |
| Conversation with Steve / without, months 2-5 | -5 / 0 | +10 / -3 |
| Event 5: Tomas trains | +10, or +5 with a deputy | 0 |
| Event 6: make him rest / accept | -15 / +10 | +10 / -5 |
| Event 7: Steve leads / both / Tomas | +15 / +5 / 0 | +5 / 0 / 0 |
| Event 8: name the lead / take the blame / defer | 0 | -20 (-5 if Tomas led) / +10 / 0 |
| Event 9: Steve handles it / outside help | +10 / 0 | 0 |

**He resigns in month 6 if strain is 60 or more, or trust is 20 or less.** Otherwise play 11B.

All other numbers are for the agent to propose in `balance.ts` and tune in Phase 2.

### Steve's resignation

| Response | Requirement | Gain | Cost |
|---|---|---|---|
| Investigate | Trust 50+ | The real reason, then choose again better informed | None |
| Aggressive | None | Blaming him publicly helps your review | Team trust collapses; others may leave |
| Compromise | None to offer; trust 40+ to succeed | He stays three months | Budget; teammates notice the special deal |
| Conciliatory | None | He helps find a successor and will take your call later | Capability drops now |

- If trust is below 40, Compromise fails: "I'm sorry, but it's too little, too late."
- If player stress is 70 or more, the Aggressive line becomes: "You know what, fuck you, Steve."

### Ending

The review returns **confirmed**, **probation extended** or **fired**, based on public trust, the weakest sector and whether the team is intact. It then quotes the three choices that mattered most, for example: "Steve covered 11 weekends. You asked about it once." End with one unresolved hint about what comes next.

## Phases

### Phase 0: Set up

Create the project, commands, folders and agent instruction files. Add one placeholder event.

**Done when:** `npm run check` passes, the placeholder can be played in a browser, and a deliberately broken event file fails validation.

### Phase 1: Rules

Build state, turn loop, effects, conditions, cause log, saves and Steve's numbers. Use stub text.

**Done when:**
- All six months can be played without the interface.
- The same seed and choices give identical results.
- Tests cover both 11A and 11B, every resignation response and all three verdicts.
- A test proves Steve can stay even without a deputy.

### Phase 2: Balance bots

Write `npm run sim` to play 10,000 seeded games each with random, cautious, overwork-Steve, protect-Steve and neglect-people strategies.

**Done when:**
- Random play makes Steve resign in 25-45% of games.
- No strategy is confirmed in more than 80% of games.
- Every option is taken and every ending is reached.
- The report flags any choice whose results are worse in every way than another's.

### Phase 3: Playable text version

Draft all event text and build the interface: briefing, choices, team panel, sector list, month-end results and final review.

**Done when:**
- Browser tests complete one run through 11A and one through 11B.
- It works with keyboard only and at 1280×720.
- Refreshing the page keeps progress.
- A run takes 20-30 minutes at normal reading speed.

**Your part:** rewrite Steve's scenes (events 1, 6, 10 and 11A) yourself and mark them `final`. Edit everything else for voice, and check that the security details ring true.

### Phase 4: Fun test (the agent cannot do this)

Host the build at a private link. Watch five people outside security play without helping them. Ask:

1. What do you think caused your ending?
2. Which teammate do you remember, and why?
3. Do you want to play again now?

**Continue only if at least three want another run or ask, "What if I had...?"** Otherwise fix the weakest part and test with new people. If a second round fails, stop or rethink the concept.

### Phase 5: Visual demo (only after passing Phase 4)

Add an SVG map, sector icons that gain layers as security improves, a consistent portrait for each teammate, and sound. Keep the rules unchanged.

**Done when:** all earlier checks pass and new players understand the map without explanation.

### Phase 6: PC version (only after Phase 5)

Wrap the game in Electron, move saves to files and build a Windows installer. If releasing on Steam, add Steamworks and disclose any AI-generated art or story text that players see.

**Done when:** it installs and runs offline on a clean Windows PC.

## Out of scope for the demo

The full five-year term, recruiting, revenue, partnerships, consoles, multiplayer, live AI dialogue, and more than three teammates (the deputy is an effect, not a character).