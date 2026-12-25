# Cyber Command: Demo Build Plan

A six-month, choice-driven management RPG. The player is the new Chief Security Officer of the Highlands, on probation after the last one was fired. Every early choice about people and budget comes due in month 6.

Each heading ends with its status in brackets, as of December 25, 2026. "Built" means the design is in the game. "In force" means a standing rule.

**This plan covers a text-only browser version.** Map, art and PC packaging wait until real players want a second run.

## How to run this plan [reference]

You need Git, the current Node.js LTS release, and Claude Code (or Codex) in your IDE's terminal.

1. Create an empty folder, save this file in it as `PLAN.md`, and run `git init`.
2. Start the agent in that folder and paste:

   > Read PLAN.md in full. Do Phase 0 only. Run every check in its "Done when" list, show me the results, commit, then stop.

3. Review, then repeat with the next phase (1A, 1B, 1C, 2, 3). Use a fresh session for each phase.
4. After Phases 1C and 3, ask a second agent:

   > Review this repo against PLAN.md. List bugs, missing requirements and choices with one obviously best answer. Do not change any code.

## Rules for the agent [in force]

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

## Stack [built]

| Need | Choice |
|---|---|
| App | Vite, React, TypeScript in strict mode |
| Content validation | Zod |
| Rules tests | Vitest |
| Full playthrough tests | Playwright |
| Saves | Browser `localStorage`, with a version number |
| Backend, accounts, live AI | None |

```text
src/sim/              state, rules, director, seeded random, balance.ts
src/sim/handlers/     the few scenes that need custom code
src/content/events/   one file per event, text included
src/content/facts.ts  registry of everything the game can remember
src/content/schema.ts allowed conditions, effects and roles
src/content/team.ts   teammates, roles and traits
src/ui/               React screens, with one generic event screen
scripts/              sim.ts (balance bots), check-content.ts
tests/                rules tests and browser playthroughs
```

Required commands: `npm run dev`, `npm run build`, `npm test`, `npm run e2e`, `npm run sim`, and `npm run check` (types, content, tests and build).

## Content architecture [built]

This format must hold up at hundreds of events, so build it in Phase 1A even though the demo has only 19.

### Events [built]

Each event states when it can appear, who it involves, and what each choice does.

```ts
export default {
  id: "leave-cancelled",
  status: "draft",
  kind: "story",
  title: "Leave cancelled",
  when: { month: [3, 3], facts: ["junior.in_training"] },
  cast: { lead: "incidentLead", junior: "junior" },
  text: "With {junior} away, {lead} has cancelled a week of leave.",
  variants: [],
  choices: [
    {
      id: "accept",
      label: "Accept it",
      tradeoff: "The desk stays covered. {lead} gets no break.",
      result: "{lead} nods and goes back to work.",
      cause: "{lead} gave up a week of leave. You let it happen.",
      effects: [
        { type: "strain", who: "lead", size: "medium" },
        { type: "trust", who: "lead", size: "-small" },
        { type: "busy", who: "lead" },
        { type: "busy", who: "player" },
        { type: "remember", fact: "lead.leave_cancelled" },
      ],
    },
    {
      id: "insist-rest",
      label: "Make them rest",
      tradeoff: "{lead} recovers. You are thin for a week.",
      result: "{lead} argues, then goes home.",
      cause: "You sent {lead} home to rest.",
      effects: [
        { type: "strain", who: "lead", size: "-large" },
        { type: "trust", who: "lead", size: "medium" },
        { type: "publicTrust", size: "-small" },
      ],
    },
  ],
} satisfies GameEvent;
```

- **Event fields:** `title` and `text` are required. `kind` is `story`, `pool` or `conversation`. A conversation also needs `with`, the cast name of the teammate it is with. Event 10 is Steve's month 5 conversation, not a story event.
- **Choice fields:** `label`, `tradeoff` (shown before choosing), `result` (shown after) and `cause` (quoted by the final review) are required. Optional: `cost` in budget points, `requires` (a condition for offering the choice), `recommendedBy` (a cast name) and `handledBy` (the cast name of whoever leads an incident, so the skill rule applies: cover or escalate).
- **Variants:** an event or choice may list `variants`, each with an `if` condition and replacement text. The first match wins. The stress-70 line uses this.
- **Text tokens:** `{lead}` and other cast names insert the teammate's name; `{sector}` inserts the event's sector. Pronouns are stored in `team.ts` and have tokens too: `{lead.subject}`, `{lead.object}` and `{lead.possessive}`, capitalised (`{lead.Subject}`) to start a sentence.
- **Conditions:** month range, facts present or absent, and a limit on a value (`value`), a teammate's trust, strain or skill (`people`), or a sector's level (`sectors`). `above` and `below` do not include the limit itself. `when`, `if` and `requires` all use the same conditions.
- **Effects:** start with `budget`, `publicTrust`, `stress`, `security`, `reveal`, `trust`, `strain`, `skill`, `busy`, `remember`, `forget`, `schedule` and `end`. Keep the total to about 15. Any effect may carry an `if` condition.
- **`schedule`** sets a fact after a number of months. This is how consequences return later without one event naming another.
- **`busy`** marks a teammate or the player as heavily involved this month, so they get no quiet-month relief.
- **Custom handlers:** only for scenes the format cannot express. The demo may have at most five events that use one: the four resignation scenes (two for the lead) and the final review.

### Roles [built]

Events ask for a role, and the game casts a teammate: `incidentLead`, `partnerLead`, `junior`, `mostStrained`, `leastTrusted`. In the demo, Steve, Nadia and Tomas fill the first three. Events may also use the sector role `weakestSector`; break ties in the order hospitals, schools, agencies.

**Signature scenes** are events 1, 10 and 11A. Only these may be written for Steve by name. Every other event, including event 6, must use roles and tokens. Names in the tables below are shorthand for the role.

### Facts [built]

Declare each fact once in `facts.ts` with an ID, a description and its possible values. In event files, always refer to a person by a name from that event's `cast`. Facts are stored against the person cast, so `lead.leave_cancelled` becomes `steve.leave_cancelled`. The final review can read facts and the cause log.

### Effect sizes [built]

Trust, strain, stress and public trust use sizes, and `balance.ts` sets their values. Budget, security and skill use a whole-number `amount` instead. A skill effect also names its `skill`: `response`, `outreach` or `analysis`. Start with:

| Size | Value |
|---|---|
| small | 5 |
| medium | 10 |
| large | 15 |
| severe | 20 |

Monthly drift, starting values and thresholds also live in `balance.ts`.

### Event director [built]

- **Story events** (`kind: "story"`) play once, in order, in their month when their conditions are met. Conditions are checked again after each choice, so one choice can unlock another event in the same month.
- **Pool events** (`kind: "pool"`) are drawn from those that qualify, using weights and cooldowns. At most one plays a month and two a game, in months 2-5. An event with `cooldown: n` stays away for n months; without it, the event plays once a game.
- Keep it this simple until the fun test passes.

### Randomness and saves [built]

- **Outcomes are never random.** Skill, security, facts and choices decide every result.
- The seed controls only starting sector security and which pool events appear. Use a separate stream for each, so a new roll in one does not change the other.
- Each save stores a save version and a content version. Old saves are migrated or refused with a clear message, never loaded silently.

### Content checks [built]

`npm run check` fails on:

- invalid files, duplicate IDs, and unknown facts, roles or effects
- a fact that is never set, or never read
- an event whose conditions can never be met
- more handlers than allowed
- an event with no free choice (event 3 is the only exception, because it comes before any spending)
- a cast name, sector or text token that the event does not define

### Do not build [in force]

A visual event editor, an entity-component system, a database, or an Ink or Yarn Spinner integration.

## Game design [built]

### Turn loop [built]

Briefing → events and choices → one private conversation → month-end results.

- **Month 1:** event 2 is the conversation with all three teammates.
- **Months 2-4:** the player picks one teammate for a short scene.
- **Month 5:** event 10 replaces the conversation. The player picks Steve, Nadia or Tomas.
- **Month 6:** no conversation.
- Countdowns use in-game hours. There are no real-time timers.
- Show the likely trade-off before a choice, but not exact numbers.
- Each choice adds its `cause` to a log. The final review quotes that log.
- Check for resignations at every month end. Any resignation scene plays before the next month starts.

### State [built]

| Value | Range | Notes |
|---|---|---|
| Budget | Whole points, never below 0 | Starts at 10. See Budget |
| Public trust | 0-100 | Affects the final review |
| Player stress | 0-100 | Starts at 45. At 70 or more, unlocks worse impulses |
| Sector security | 1, 2 or 3, plus `revealed` | Hospitals, schools, government agencies. Shows as "Unknown" until revealed |
| Teammate trust | 0-100 each | Falls when neglected |
| Teammate strain | 0-100 each | Rises with overuse |
| Teammate skill | 0-5 each | Response, outreach, analysis |

There is no revenue system in the demo.

### Budget [built]

- The player starts with 10 points. There is no monthly income; only events add or remove points.
- Show costs before a choice. Disable choices the player cannot afford.
- Starting costs in points: 3 for each program funded in event 3, 3 for outside help in event 9 and 2 for Compromise.
- Spending on pool events can currently leave too little for outside help in event 9. Tune this in Phase 2. Being unable to afford Compromise after paying for outside help is intended.

### Skill and security [built]

- Starting skills: Steve response 4, Nadia outreach 4, Tomas response 2. The agent proposes the rest.
- Response 3 or more **covers** an incident. Below 3, it **escalates** to the incident lead and the player.
- Each sector starts at 1 or 2, set by the seed. The rules always use the real level, even when it shows as Unknown.
- Funding hospital backups or school defenses raises that sector by 1. Covering event 7 raises agencies by 1.
- In event 9, a sector that gets hit drops by 1 (never below 1) if handled in-house. With outside help it rises by 1 instead.

### Conversations [built]

Each is one short scene with two or three replies, stored as `kind: "conversation"`. Write one per teammate for months 2-4, plus Nadia and Tomas for month 5. That makes 11; event 10 is Steve's month 5 scene. They are not counted in the 19 events.

- The teammate chosen gets strain -5 and trust +10, or +5 when player stress is 60 or more. Each one passed over gets trust -3.
- Planning outreach with Nadia raises public trust only while it is below 60. The choice says so when it won't help.
- Nadia also reveals one unknown sector. Tomas also hints at who is most strained.
- While Tomas is training in month 3, he can't be chosen and loses no trust.

### Stress and strain [built]

Stress belongs to the player and strain to teammates. These rules apply to every teammate, not just Steve.

| What happens | Teammate strain | Player stress |
|---|---|---|
| Leads a high-risk incident | +15 | Taking over: +15 |
| Shares a high-risk incident | +5 | +5 in event 1, +10 in event 7 |
| Works overtime, a weekend or cancelled leave | +10 | +10 |
| Is publicly blamed by the player | +15 | 0 |
| The player takes the blame | 0 | 0 |
| The player accepts their recommendation | -5 | 0 |
| A less skilled teammate's incident escalates to them | +5 | +10 |
| Trained junior is back (months 4-5, incident lead only) | -5 a month | 0 |
| Quiet month: not marked `busy`, months 2-5 | -5 | -5 |

- **Quiet month** covers both having no high-risk work and having teammates cover an incident without needing help. It applies once a month.
- A choice with `recommendedBy` applies the -5 automatically. One recommendation each: Steve wants hospital backups (event 3), Nadia wants compromise (event 4), Tomas wants the training (event 5).
- Where an event's own numbers appear in the tables below, use those. Do not add this table on top.

### Team [built]

- **Steve:** veteran incident lead. Dry, proud and tired. He carries every crisis and won't say when it is too much.
- **Nadia:** runs partner relations. Warm and politically sharp. She tells you what partners really think.
- **Tomas:** promising junior. Eager and anxious. He grows if trusted, and is shaken if blamed.

### Events (19) [built]

Event 1 has a follow-up: the hospital asks whether to pay. The answers change stress, public trust and the partner lead, never Steve's numbers.

The office is a national response team that victims call in. No country is named; US law is the reference for legal details.

Events 1-12 and 16-19 are story events, except event 10, which is a conversation. Events 13-15 are pool events. An event with several versions may use several files.

| # | Month | Event | Core choice |
|---|---|---|---|
| 1 | 1 | Hospital ransomware on day one | Let Steve lead, take over, or coordinate as a team; then advise on the ransom |
| 2 | 1 | Meet the team | What to ask; answers reveal sector security |
| 3 | 2 | Fund two of three | Hospital backups, school phishing defenses, or a deputy for Steve |
| 4 | 2 | A hospital pushes back | Insist, compromise (Nadia's advice), or send Nadia |
| 5 | 3 | Train Tomas? | A month away for later skill, or keep him working |
| 6 | 3 | Steve cancels his leave (only if Tomas trains) | Accept it, or make him rest |
| 7 | 4 | Benefits agency breach | Steve leads, Tomas leads, or Steve leads with Tomas supporting |
| 8 | 4 | The press asks who was at fault | Name the lead, take the blame, or defer |
| 9 | 5 | Your gap gets hit | Steve handles it, or pay for outside help |
| 10 | 5 | Steve has gone quiet | Spend your one conversation on him, Nadia or Tomas |
| 11A | 6 | Steve resigns | See below |
| 11B | 6 | Steve stays; your weakest sector turns on you | Apologize, bargain, or push back |
| 12 | 6 | Probation review | Final verdict |
| 13-15 | 2-5 | Three filler events, two drawn by seed | Budget cut, vendor offer, good press |
| 16 | 3 | A shared supplier goes dark | Hospitals first, schools first, or strip the agency watch |
| 17 | 4 | An exploited gateway flaw in all three sectors | Which sector gets nobody. With the partner lead or junior gone, only one sector is covered; both uncovered ones weaken, but only one returns in month 5 (hospitals first, then schools) |
| 18 | 6 | The board wants a full account in 72 hours | Nadia, Tomas, or everyone carries it |
| 19 | 5 | The door you left open | Shut the sector down, keep it running while records leak, or send Nadia and Tomas in |

**Events 16 and 17** are shortages: every answer lowers one sector's security by 1, or costs public trust if that sector is already at 1. They use no budget and never change Steve's numbers. In event 17, a junior below response 3 also costs public trust.

**Event 19** always happens: whichever sector got nobody in event 17 is breached, before event 9. It has one version per sector and no option that budget can buy. Shutting down costs 20 public trust and 5 of Nadia's trust. Keeping it running costs 10 public trust and one security level, plus 10 more public trust if that sector is already at 1. Sending the team costs Nadia and Tomas 10 strain and 5 trust each, just before event 18. It never changes Steve's numbers. No option should be right in most games.

**Event 18** guarantees that someone ends the demo tired or worse. It adds 30 strain to whoever carries it, so someone already worn out can reach near breaking. It never changes Steve's numbers.

**Event 3** offers three pairs: hospitals and schools, hospitals and deputy, or schools and deputy.

**Event 5:** Tomas is away for month 3 only. He returns with response +1, in time for event 7. The choice only needs to remember `junior.in_training`; the rules then end the training, set `junior.trained` and raise his skill.

**Event 7:** if Tomas leads, he covers the incident if trained and escalates it if not. If Steve leads with Tomas supporting (`both-lead`), it is covered.

**Event 8:** "name the lead" blames whoever led event 7. If Steve led with Tomas supporting, it blames Steve. If Tomas is named, he gets strain +15 and trust -20. Naming someone gains public trust, deferring loses a little, and taking the blame loses more.

**Event 9** has three versions, one for whatever went unfunded in event 3:

- **Hospitals or schools:** that sector is attacked.
- **Deputy:** two smaller incidents land on the same weekend with nobody to cover. Outside help can take only one, so Steve still works the other. Handling both in-house also costs the player +15 stress. These smaller incidents change no sector's security.

### Steve's numbers [built]

Start at strain 35, trust 40. Clamp both to 0-100.

| Choice | Strain | Trust |
|---|---|---|
| Event 1: Steve leads / you take over / team | +10 / 0 / +5 | +10 / -5 / +5 |
| Event 3: hospital backups and a deputy (his advice) | -5 | 0 |
| Event 3: deputy funded / not funded | see next row | +5 (0 if chosen over hospital backups) / -10 |
| Each month 2-5 | +5, or 0 from month 3 with a deputy | 0 |
| Each month 4-5, if Tomas trained | -5 | 0 |
| Each quiet month 2-5 | -5 | 0 |
| Conversation with Steve / without, months 2-5 | -5 / 0 | +10 / -3 |
| Event 5: Tomas trains | +10, or +5 with a deputy | 0 |
| Event 6: make him rest / accept | -15 / +10 | +10 / -5 |
| Event 7: Steve leads / both / Tomas trained / Tomas untrained | +15 / +5 / 0 / +5 | +5 / 0 / 0 / 0 |
| Event 8: name the lead / take the blame / defer | +15 (0 if Tomas led) / 0 / 0 | -20 (-5 if Tomas led) / +10 / 0 |
| Event 9, sector gap: Steve handles it / outside help | +10 / 0 | 0 |
| Event 9, deputy gap: Steve handles both / outside help | +15 / +5 | 0 |

**When Steve is busy (no quiet-month relief):** month 3 if his leave is cancelled; month 4 unless a trained Tomas leads; month 5 if he handles event 9, and always with the deputy gap.

**He resigns at a month end** after 3 month ends in a row near breaking (strain 60 or more), or at once if trust is broken (20 or less) while worn out or worse (strain 45 or more). The resignation scene plays before the next month starts. If he isn't kept, he is gone at once: later events are reworded, their costs fall on the player, and work he would have taken can go to Tomas at a heavy strain cost. Otherwise play 11B.

In event files, write these as effect sizes: 5 is small, 10 medium, 15 large and 20 severe. The monthly changes are rules in `balance.ts`, not events. Store "deputy funded" as the fact `deputy_funded`. The rules read it, along with `in_training` and `trained`; see `ruleFacts` in `facts.ts`.

**Expected results.** Checking every path, with random choices, before budget limits and burnout, gives the odds below. They include weaker conversations at high player stress, which add 1-3 points.

| Situation | Chance Steve resigns |
|---|---|
| All games | 14% |
| Deputy funded | 6% |
| No deputy | 30% |
| No deputy, 0-1 good calls | 82% |
| No deputy, 3 good calls | 40% |
| No deputy, 4 good calls | 23% |
| No deputy, 5 good calls | 9% |
| No deputy, all 6 good calls | 0% |

The six good calls: Steve doesn't lead event 1 alone; at least two conversations with him in months 2-5; he keeps his leave; he doesn't lead event 7 alone; he isn't blamed; outside help in event 9.

All other numbers are for the agent to propose in `balance.ts` and tune in Phase 2.

### Steve's resignation [built]

| Response | Requirement | Gain | Cost |
|---|---|---|---|
| Investigate | Trust 21+ (not broken) | The real reason, then choose again. Compromise no longer upsets teammates; Conciliatory gains teammates' trust | Player stress +5 |
| Aggressive | None | Blaming him publicly helps your review | Team trust collapses; others may leave |
| Compromise | 2 budget to offer; trust 40+ to succeed | He stays three months | The budget; teammates notice the special deal and lose trust |
| Conciliatory | None | He helps find a successor and will take your call later | Capability drops now |

- After any response, a teammate whose trust is 20 or less also resigns, in a scene of their own (see Quitting).
- If trust is below 40, Compromise fails and costs nothing: "I'm sorry, but it's too little, too late."
- If player stress is 70 or more, the Aggressive line becomes: "You know what, fuck you, Steve."

### Ending [built]

The problems are: public trust under 45; two or more sectors at 1; a teammate has left; average team trust under 45; a teammate still there with strain 60 or more; a teammate still there with trust under 30, which is where public blame usually leaves someone. One exposed sector is allowed, because the shortage events force it.

Check in this order:

| Verdict | Rule |
|---|---|
| **Fired** | Public trust under 30, or at least two problems |
| **Confirmed** | Public trust 50 or more and no problems |
| **Probation extended** | Anything else |

If Compromise succeeds, Steve has not left. Use real sector levels, and reveal them in the review.

The review then quotes the `cause` of the three choices that mattered most. Score each choice by adding up the size of its effects, using weights in `balance.ts`. Break ties by taking the earlier choice. For example: "Steve gave up a week of leave. You let it happen." End with one unresolved hint about what comes next.

## Phases [in progress]

### Phase 0: Set up [done]

Create the project, commands, folders and agent instruction files. Add one placeholder event.

**Done when:** `npm run check` passes, the placeholder can be played in a browser, and a deliberately broken event file fails validation.

### Phase 1A: Content format [done]

Build the event schema, facts registry, team and role definitions, and content checks. Replace the Phase 0 JSON placeholder and its schema with the format above. Rename `scripts/validate-content.ts` to `scripts/check-content.ts` and update `package.json`.

**Done when:**
- One story, one pool and one conversation example pass `npm run check`.
- Tests confirm each content check fails on a deliberately bad file.
- The app still loads and shows an example event.

### Phase 1B: Rules [done]

Build state, effects, conditions, turn loop, director, cause log, saves, and the budget, skill, stress and strain rules. Test with small fixture events.

**Done when:**
- Six months of fixture events can be played without the interface.
- The same seed, choices and content version give identical results.
- Tests cover every row of the stress and strain table.
- Tests cover saving, loading, and refusing an incompatible save.

### Phase 1C: Demo content in stub text [done]

Add all 15 events, 11 conversations, Steve's numbers, the resignation and the final review.

**Done when:**
- All six months can be played without the interface.
- A new pool event can be added with one new file and any new facts it needs, with no rule or interface changes.
- A test swaps in a different incident lead, and every event except signature scenes still works.
- Tests cover both 11A and 11B, all three versions of event 9, every resignation response and all three verdicts.
- A test proves Steve can stay even without a deputy.
- A test proves Steve resigns when there is no deputy and every call goes against him.

### Phase 2: Balance bots [done]

Write `npm run sim` to play 10,000 seeded games each with random, cautious, overwork-Steve, protect-Steve, protect-team and neglect-people strategies.

**Done when:**
- Random play makes Steve resign in 5-20% of games, and overworking him does in at least 90%.
- With no deputy, he resigns in at least 85% of games with 0-1 good calls (some end in burnout first), and at most 15% with 5-6.
- Player stress reaches 70 in 5-20% of random games.
- No strategy is confirmed in more than 80% of games.
- Neglect-people is confirmed less often than protect-Steve, and dismissed or burned out more often than random play.
- Protect-team is confirmed more often than any other strategy and in at least 40% of games, and fired less often than random play.
- Every game that still has a team and doesn't end in burnout ends with at least one teammate shown as tired or worse.
- Every option is taken and every ending is reached.
- The report shows how often pool-event spending leaves too little for outside help, and tuning makes it usually affordable (at least 75% of random games).
- The report flags any choice whose results are worse in every way than another's.
- The report lists how often each event and choice appears, and flags any that never do.

### Phase 3: Playable text version [partly done: built; run length untimed, no text marked final]

Draft all event text and build the interface: briefing, choices, team panel, sector list, month-end results and final review.

**Done when:**
- Browser tests complete one run through 11A and one through 11B.
- It works with keyboard only and at 1280×720.
- Refreshing the page keeps progress.
- A run takes 20-30 minutes at normal reading speed.

**Your part:** rewrite Steve's signature scenes (events 1, 10 and 11A) and event 6 yourself and mark them `final`. Keep the role tokens in event 6. Edit everything else for voice, and check that the security details ring true.

### Phase 4: Fun test (the agent cannot do this) [not started]

Host the build at a private link. Watch five people outside security play without helping them. Ask:

1. What do you think caused your ending?
2. Which teammate do you remember, and why?
3. Do you want to play again now?

**Continue only if at least three want another run or ask, "What if I had...?"** Otherwise fix the weakest part and test with new people. If a second round fails, stop or rethink the concept.

### Phase 5: Visual demo (only after passing Phase 4) [partly done]

5A to 5D were built early, before the fun test. The rest still waits for it.

Add layout, teammate portraits, sector icons, an SVG map and sound, one subphase at a time. Keep the rules unchanged. Every subphase must still pass all earlier checks, including keyboard-only play and no sideways scrolling at 1280×720.

#### 5A: Game layout [done]

Arrange the screen into fixed regions: a status bar (month, budget, public trust, stress), a stage for the current event, a team column and a sector strip. The sector strip stays text until 5D.

**Done when:** every screen uses the same regions, nothing shown today is lost, and each choice can be reached without the status bar or team column scrolling out of view at 1280×720.

#### 5B: Portraits of who matters now [done]

Show portraits from `public/portraits` (`<teammate>-<mood>.svg`; moods: rested, stretched, worn-out, worried, angry, proud). The team column shows all three; the stage shows larger portraits of only those involved:

| Screen | On stage |
|---|---|
| Event | Teammates named in its title or text |
| Conversation | The teammate being spoken to |
| Conversation picker | Everyone available |
| Briefing | Teammates it names |

The mood comes from state, first match wins: trust broken, angry; near breaking or worn out, the worn-out face; trust wary, worried; tired, the stretched face; otherwise rested. A teammate who has left is greyed out. Thresholds are the `display` bands in `balance.ts`.

**Done when:** tests cover every mood and every screen above, including a swapped incident lead; each portrait has alt text giving name and mood; a missing image never blocks play.

#### 5C: Reactions [done]

After a choice, show the teammates it affected, with arrows for trust and energy (two down for a sharp fall in trust): proud if trust rose, angry if it fell by 10 or more, worried if it fell less, otherwise their new state. Month-end and the final review show how each teammate ended up; month-end marks trust and energy changes with arrows on the portrait cards instead of sentences. Strain is shown to the player as Energy, so an up arrow is always good: more strain is energy going down.

**Done when:** all six moods appear in play, reactions survive a refresh, and no reaction relies on the face alone (the text says what changed).

#### 5D: Sector icons [done]

One icon each for hospitals, schools and agencies, with no circle when Exposed, one when Patchy and two when Solid, and a distinct unknown state.

**Done when:** the three levels and unknown are told apart without colour.

#### 5E: SVG map [not started]

Place the three sectors on a map in the sector strip and mark the one an event concerns.

**Done when:** new players understand the map without explanation.

#### 5F: Sound [not started]

A few short cues (new event, month end, verdict) with a mute control that is remembered.

**Done when:** the game is complete and understandable with sound off.

### Phase 6: PC version (only after Phase 5) [not started]

Wrap the game in Electron, move saves to files and build a Windows installer. If releasing on Steam, add Steamworks and disclose any AI-generated art or story text that players see.

**Done when:** it installs and runs offline on a clean Windows PC.

## Quitting [done]

In a month someone leaves, nobody else's trust rises: each ends the month at no more than they began it, and drops stand.

At each month end, Nadia or Tomas resigns after 2 month ends in a row near breaking (strain 60 or more), or 2 in a row with broken trust (20 or less) while worn out or worse (strain 45 or more). The lead's departure also makes anyone with broken trust resign. The incident lead resigns only under the rule in Steve's numbers.

Each plays a scene before the next month starts. A deal to stay costs 2 budget and works at trust 40 or more; a refused deal costs stress. Otherwise they are thanked or blamed, and leave. A departure sets the teammate's `quit` fact, counts as "a teammate has left" in the verdict, and no choice can require anything of someone who has gone.

## Upcoming work: what player stress does [done]

S1-S3 are built. Build one item at a time, tests first. Thresholds are tunable numbers in `balance.ts`. Only S1 touches Steve's numbers: a distracted talk with him gains less trust.

### S1: Weaker conversations [done]

At stress 60 or more, the teammate chosen gets half the usual trust (+5 instead of +10). Strain relief and the trust lost by those passed over stay the same. The result says you were distracted.

**Done when:** tests cover 59 and 60, and the screen says in words why the conversation did less.

### S2: Careful options disappear [done]

At stress 75 or more, the careful option in a major event (such as investigating or coordinating as a team) can't be taken: coordinating on day one, the phased rollout, leading the breach with support, and asking for the real reason. It uses the existing `value` condition on `stress`. It stays visible, disabled, with "You're too tired for this". Every event must still offer at least two options.

**Done when:** content checks prove no event drops below two options at any stress, and tests cover 74 and 75.

### S3: Burnout [done]

The game ends at once and the player resigns if stress reaches 100, or is at 70 or more ("At your limit") at two month ends in a row. Month 6 ends as the board sits down, so the resignation comes instead of the verdict. The ending has its own text, a memo to the next CISO and causes, and no verdict.

The game also ends at once, with its own text, if everyone on the team has left.

**Done when:** tests cover 99 and 100, saves reload into the ending, and in simulation neglect-people can burn out while protect-team never does.

After S1-S3, rerun the simulation: the Phase 2 targets must still pass, including stress reaching 70 in 5-20% of random games.

## Growing past the demo (only after passing Phase 4) [not started]

- **Content mix:** about 10% signature scenes written by you, 30% reactive events you edit heavily, and 60% short routine events.
- **Batches of about 10:** write, validate, run the bots, play, then start the next batch.
- **Reuse before adding:** bring back an earlier choice before inventing a new standalone incident.
- **Director upgrades at about 50 events:** pacing between tense and quiet months, limits on repeated themes, and multi-month storylines.
- **Editing budget:** allow 20-30 minutes of your time per event. At 400 events, that is roughly 130-200 hours.

## Out of scope for the demo [in force]

The full five-year term, recruiting, revenue, partnerships, consoles, multiplayer, live AI dialogue, and more than three teammates (the deputy is an effect, not a character).
