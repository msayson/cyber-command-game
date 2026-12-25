<h1 align="center"><img src="public/favicon.svg" alt="Cyber Command icon: a mug with a shield on it" width="32" height="32" align="center"> Cyber Command</h1>

A choice-driven management RPG that runs in the browser. You are the new director of a national cyber office, on six months' probation, with a small team, a thin budget and three sectors to protect: hospitals, schools and government agencies.

Every choice costs something: money, public trust, your own nerves, or one of your people. Neglect the team and they resign; push yourself too far and so do you. At the end, the board reads your record and decides whether you stay.

All organizations and people are fictional.

## Run it

Needs Node.js 22.12 or later.

```sh
npm install
npm run dev
```

Then open http://localhost:5173. Add `?seed=1` and start a new game to replay a particular setup.

## Develop

| Command | Does |
|---|---|
| `npm run check` | Types, content checks, tests and build |
| `npm run e2e` | Browser tests (first run `npx playwright install chromium`) |
| `npm run sim` | Balance simulation |
| `npm run lint` | Lint |

Game text lives in `src/content`, rules in `src/sim` and screens in `src/ui`. See [PLAN.md](PLAN.md) for what is left to do.
