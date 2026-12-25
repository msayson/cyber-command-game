# Cyber Command: Demo Build Plan

A six-month, choice-driven management RPG, text first, in the browser. The player is the new Chief Security Officer of the Highlands, on probation.

The text version and 5A-5D are built; see git history for the earlier plan. This file covers only what is left.

Agent rules are in `CLAUDE.md`.

## Stack

Vite, React and strict TypeScript; Zod for content; Vitest and Playwright for tests; saves in `localStorage` with a version. No backend, accounts or live AI.

Commands: `npm run dev`, `npm run build`, `npm test`, `npm run e2e`, `npm run sim`, `npm run content`, `npm run check` (content, types, tests and build).

## Content architecture

- **Where things are:** events in `src/content/events` (one file each), facts in `facts.ts`, teammates and roles in `team.ts`, the allowed format in `schema.ts`, interface text in `ui.ts`. Rules are in `src/sim`, custom scenes in `src/sim/handlers`, screens in `src/ui`.
- **Events:** `story` (once, in its month, when conditions are met), `pool` (at most one a month and two a game, months 2-5) or `conversation` (needs `with`). Each choice has `label`, `tradeoff`, `result`, `cause` and `effects`.
- **Variants:** replacement text under an `if` condition; the first match wins. An event variant may also change the title.
- **Roles and tokens:** events cast roles (`incidentLead`, `partnerLead`, `junior`, `mostStrained`, `leastTrusted`, `weakestSector`) and use tokens such as `{lead}` and `{lead.Subject}`. Only events 1 (day one), 10 (gone quiet) and 11A (resignation) may name Steve.
- **Departures:** anyone can resign. No text or choice may have someone who has left act or speak.
- **Outcomes are never random.** The seed only sets starting sector security and which pool events appear.
- **Custom handlers:** at most five events may use one.
- **Text:** no country is named; US law is the reference. The player sees strain as Energy.
- **Numbers:** tunable values are in `balance.ts`. Balance targets are in `scripts/report.ts`, and `npm run check` enforces them, as well as the resignation odds in `tests/rules/steve-odds.test.ts`.

## Outstanding work

### Finish Phase 3

- Time a full run: it should take 20-30 minutes at normal reading speed.
- **Human task:** rewrite events 1, 10, 11A and 6 and mark them `final`, keeping the role tokens in event 6. Edit the rest for voice and check that the security details ring true.

### Phase 4: Fun test (the agent cannot do this)

Host the build at a private link. Watch five people outside security play without helping them. Ask:

1. What do you think caused your ending?
2. Which teammate do you remember, and why?
3. Do you want to play again now?

**Continue only if at least three want another run or ask, "What if I had...?"** Otherwise fix the weakest part and test with new people. If a second round fails, stop or rethink the concept.

### Phase 5: the rest (only after passing Phase 4)

One subphase at a time. Keep the rules unchanged. Each must still pass all earlier checks, including keyboard-only play and no sideways scrolling at 1280×720.

- **5E: SVG map.** Place the three sectors on a map in the sector strip and mark the one an event concerns. **Done when:** new players understand the map without explanation.
- **5F: Sound.** A few short cues (new event, month end, verdict) with a mute control that is remembered. **Done when:** the game is complete and understandable with sound off.

### Phase 6: PC version (only after Phase 5)

Wrap the game in Electron, move saves to files and build a Windows installer. If releasing on Steam, add Steamworks and disclose any AI-generated art or story text that players see.

**Done when:** it installs and runs offline on a clean Windows PC.

## Growing past the demo (only after passing Phase 4)

- **Content mix:** about 10% signature scenes written by you, 30% reactive events you edit heavily, and 60% short routine events.
- **Batches of about 10:** write, validate, run the bots, play, then start the next batch.
- **Reuse before adding:** bring back an earlier choice before inventing a new standalone incident.
- **Director upgrades at about 50 events:** pacing between tense and quiet months, limits on repeated themes, and multi-month storylines.
- **Editing budget:** allow 20-30 minutes of your time per event. At 400 events, that is roughly 130-200 hours.

## Out of scope for the demo

The full five-year term, recruiting, revenue, partnerships, consoles, multiplayer, live AI dialogue, and more than three teammates (the deputy is an effect, not a character).
