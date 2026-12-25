import { expect, test } from 'vitest'
import { events as demoEvents } from '../../src/content'
import { balance } from '../../src/sim/balance'
import { createInitialState, playSixMonths, type Decider } from '../../src/sim'
import { choice, event, talks } from './fixtures'

// Replays every path through the incident lead's numbers on the real engine and
// compares the odds of resignation with the expected figures below.
const strain = (size: string, extra = {}) => ({ type: 'strain', who: 'lead', size, ...extra })
const trust = (size: string, extra = {}) => ({ type: 'trust', who: 'lead', size, ...extra })
const remember = (fact: string) => ({ type: 'remember', fact })
const busy = { type: 'busy', who: 'lead' }
const deputy = { if: { facts: ['deputy_funded'] } }
const noDeputy = { if: { notFacts: ['deputy_funded'] } }
const juniorLed = { if: { facts: ['junior.led'] } }
const juniorDidNotLead = { if: { notFacts: ['junior.led'] } }

const events = [
  event('e1', { when: { month: [1, 1] }, choices: [
    choice('steve', [strain('medium'), trust('medium')]),
    choice('player', [trust('-small')]),
    choice('team', [strain('small'), trust('small')]),
  ] }),
  event('e3', { when: { month: [2, 2] }, choices: [
    choice('hospitals-schools', [trust('-medium')]),
    choice('hospitals-deputy', [trust('small'), remember('deputy_funded')], { recommendedBy: 'lead' }),
    choice('schools-deputy', [remember('deputy_funded')]),
  ] }),
  event('e5', { when: { month: [3, 3] }, choices: [
    choice('train', [strain('small', deputy), strain('medium', noDeputy), remember('junior.in_training')]),
    choice('keep'),
  ] }),
  event('e6', { when: { month: [3, 3], facts: ['junior.in_training'] }, choices: [
    choice('rest', [strain('-large'), trust('medium')]),
    choice('accept', [strain('medium'), trust('-small'), busy]),
  ] }),
  event('e7', { when: { month: [4, 4] }, choices: [
    choice('steve', [strain('large'), trust('small'), busy]),
    choice('both', [strain('small'), busy]),
    choice('tomas', [remember('junior.led')], { handledBy: 'junior' }),
  ] }),
  event('e8', { when: { month: [4, 4] }, choices: [
    choice('name', [strain('large', juniorDidNotLead), trust('-severe', juniorDidNotLead), trust('-small', juniorLed)]),
    choice('blame-self', [trust('medium')]),
    choice('defer'),
  ] }),
  event('e9-sector', { when: { month: [5, 5], facts: ['deputy_funded'] }, choices: [
    choice('steve', [strain('medium'), busy]),
    choice('help'),
  ] }),
  event('e9-deputy', { when: { month: [5, 5], notFacts: ['deputy_funded'] }, choices: [
    choice('steve', [strain('large'), busy]),
    choice('help', [strain('small'), busy]),
  ] }),
  ...talks,
]

// The fixtures use short IDs; this maps them to the demo's event and choice IDs.
const demoPicks: Record<string, [string[], Record<string, string>]> = {
  e1: [['hospital-ransomware'], { steve: 'lead-leads', player: 'take-over', team: 'coordinate-team' }],
  e3: [['fund-two-of-three'], {}],
  e5: [['train-junior'], { keep: 'keep-working' }],
  e6: [['leave-cancelled'], { rest: 'insist-rest' }],
  e7: [['benefits-breach'], { steve: 'lead-leads', both: 'both-lead', tomas: 'junior-leads' }],
  e8: [['press-asks'], { name: 'name-lead', 'blame-self': 'take-blame' }],
  e9: [['gap-hit-hospitals', 'gap-hit-schools', 'gap-hit-deputy'], { steve: 'handle-in-house', help: 'outside-help' }],
}

function demoChoices(picks: Record<string, string>): Record<string, string> {
  // The table has no row for this one, so it takes an answer that leaves the lead's numbers alone.
  const result: Record<string, string> = { 'hospital-pushback': 'compromise' }
  for (const [key, [eventIds, renamed]] of Object.entries(demoPicks)) {
    const pick = picks[key === 'e9' ? 'e9-sector' : key]
    if (pick) for (const id of eventIds) result[id] = renamed[pick] ?? pick
  }
  return result
}

const talkPartner = { lead: ['talk-lead-month-', 'gone-quiet'], other: 'talk-partner-month-' }

test.each(['fixture', 'demo'])("Steve's resignation odds match the plan: %s events", (source) => {
  const totals = new Map<string, { resigned: number; weight: number }>()
  const add = (key: string, resigned: boolean, weight: number) => {
    const total = totals.get(key) ?? { resigned: 0, weight: 0 }
    total.weight += weight
    if (resigned) total.resigned += weight
    totals.set(key, total)
  }

  for (const e1 of ['steve', 'player', 'team'])
  for (const e3 of ['hospitals-schools', 'hospitals-deputy', 'schools-deputy'])
  for (const [e5, e6] of [['train', 'rest'], ['train', 'accept'], ['keep', '']])
  for (const e7 of ['steve', 'both', 'tomas'])
  for (const e8 of ['name', 'blame-self', 'defer'])
  for (const e9 of ['steve', 'help'])
  for (let talkMask = 0; talkMask < 16; talkMask += 1) {
    const picks: Record<string, string> = { e1, e3, e5, e6, e7, e8, 'e9-sector': e9, 'e9-deputy': e9 }
    const talksToSteve = (month: number) => Boolean(talkMask & (1 << (month - 2)))
    const decide: Decider = {
      choose: (item) => picks[item.id] ?? 'go',
      converse: (_, state) => (talksToSteve(state.month) ? 'talk-lead' : 'talk-partner'),
    }
    const state = createInitialState(1)
    if (source === 'fixture') {
      playSixMonths(state, events, decide)
    } else {
      // The plan's table ignores budget limits, burnout and lost careful options. Weaker conversations still apply.
      state.budget = 100
      const holdBackStress = () => {
        state.stress = Math.min(state.stress, balance.stress.carefulLostAt - 1)
        // Nor the two months at the limit that now end a game.
        state.limitMonths = 0
      }
      const choices = demoChoices(picks)
      // The table asks whether he resigns, so the scene itself is left out.
      playSixMonths(state, demoEvents.filter((item) => item.handler !== 'resignation'), {
        choose: (item, choiceIds) => {
          holdBackStress()
          return choices[item.id] ?? choiceIds[0]
        },
        converse: (conversations, current) => conversations.find((item) =>
          talksToSteve(current.month)
            ? talkPartner.lead.some((prefix) => item.id.startsWith(prefix))
            : item.id.startsWith(talkPartner.other),
        )?.id,
      })
    }
    if (source === 'demo') expect(state.ending).not.toBe('burnout')
    const resigned = Boolean(state.facts['steve.resigning'])

    // Each option is equally likely, and each available teammate is equally likely to be chosen.
    let weight = e5 === 'keep' ? 2 : 1
    let talkCount = 0
    for (const month of [2, 3, 4, 5]) {
      const chance = month === 3 && e5 === 'train' ? 1 / 2 : 1 / 3
      weight *= talksToSteve(month) ? chance : 1 - chance
      if (talksToSteve(month)) talkCount += 1
    }

    add('all', resigned, weight)
    if (e3 !== 'hospitals-schools') {
      add('deputy', resigned, weight)
      continue
    }
    add('no deputy', resigned, weight)
    const good = [e1 !== 'steve', talkCount >= 2, e6 !== 'accept', e7 !== 'steve', e8 !== 'name', e9 === 'help']
      .filter(Boolean).length
    add(good <= 1 ? 'good 0-1' : `good ${good}`, resigned, weight)
  }

  const percent = (key: string) => {
    const total = totals.get(key)!
    return Math.round((100 * total.resigned) / total.weight)
  }
  expect({
    all: percent('all'),
    deputy: percent('deputy'),
    noDeputy: percent('no deputy'),
    good01: percent('good 0-1'),
    good3: percent('good 3'),
    good4: percent('good 4'),
    good5: percent('good 5'),
    good6: percent('good 6'),
  }).toEqual(source === 'fixture'
    // The fixture never stresses the player, so its conversations are never weakened.
    ? { all: 12, deputy: 5, noDeputy: 27, good01: 82, good3: 36, good4: 19, good5: 7, good6: 0 }
    : { all: 14, deputy: 6, noDeputy: 29, good01: 82, good3: 39, good4: 22, good5: 8, good6: 0 })
}, 120_000)
