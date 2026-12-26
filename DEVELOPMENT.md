# Developing Cyber Command

A browser game built with Vite, React and TypeScript. It has no backend; saves live in `localStorage`.

## Run it

Needs Node.js 26 or later. With nvm, run `nvm install` to get it.

```sh
npm install
npm run dev
```

Then open http://localhost:5173. Add `?seed=1` and start a new game to replay a particular setup.

## Commands

| Command | Does |
|---|---|
| `npm run check` | Types, content checks, tests and build |
| `npm run e2e` | Browser tests (first run `npx playwright install chromium`) |
| `npm run sim` | Balance simulation |
| `npm run lint` | Lint |

## Where things are

- `src/content`: game text and events
- `src/sim`: rules, with tunable numbers in `balance.ts`
- `src/ui`: screens

[PLAN.md](PLAN.md) covers the content format and what is left to do. Rules for coding agents are in [CLAUDE.md](CLAUDE.md).

Changing events or balance numbers makes existing saves incompatible.

## Deploy

Every push to `main` runs `npm run check`, then publishes to https://msayson.github.io/cyber-command-game/ through [GitHub Actions](.github/workflows/deploy.yml).
