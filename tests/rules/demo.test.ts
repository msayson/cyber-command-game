import { readdirSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { events } from '../../src/content'
import {
  balance,
  advanceMonth,
  applyChoice,
  availableChoiceIds,
  castEvent,
  choiceText,
  createInitialState,
  finalReview,
  playMonth,
  renderText,
  verdict,
  type GameState,
} from '../../src/sim'
import { bestCalls, confirmingCalls, deciderFor, firingCalls, play, worstCalls } from './demo'

const byId = (id: string) => events.find((item) => item.id === id)!
const eventNine = ['gap-hit-hospitals', 'gap-hit-schools', 'gap-hit-deputy']

describe('the full game', () => {
  test('every event file is loaded', () => {
    expect(events).toHaveLength(readdirSync('src/content/events').length)
    expect(events.filter((item) => item.kind === 'conversation' && item.id !== 'gone-quiet')).toHaveLength(11)
  })

  test('all six months play through to the review', () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const { state, played } = play({ seed, talk: (month) => (['lead', 'partner', 'junior'] as const)[(seed + month) % 3] })
      expect(state.ended).toBe(true)
      // Carrying on after people leave can burn the player out, which ends the game early.
      if (state.ending === 'burnout') continue
      expect(state.month).toBe(6)
      expect(played.at(-1)).toBe('probation-review')
      expect(state.causes.filter((cause) => cause.month >= 2 && cause.month <= 5 && /^(talk-|gone-quiet)/.test(cause.eventId))).toHaveLength(4)
    }
  })

  test('the same seed and choices give identical results', () => {
    expect(play({ seed: 42 }).state).toEqual(play({ seed: 42 }).state)
  })

  test('two different filler events appear in a game', () => {
    const pools = events.filter((item) => item.kind === 'pool').map((item) => item.id)
    const { played } = play({ seed: 3 })
    expect(new Set(played.filter((id) => pools.includes(id))).size).toBe(2)
  })
})

describe("Steve's two endings", () => {
  test('he resigns with no deputy when every call goes against him', () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const { state, played } = play({ ...worstCalls, seed })
      expect(state.facts.deputy_funded).toBeUndefined()
      expect(played).toContain('resignation')
      expect(played).not.toContain('weakest-sector-turns')
    }
  })

  test('he can stay without a deputy', () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const { state, played } = play({ ...bestCalls, seed })
      expect(state.facts.deputy_funded).toBeUndefined()
      expect(state.teammates.steve.left).toBe(false)
      expect(played).not.toContain('resignation')
      if (state.ending !== 'burnout') expect(played).toContain('weakest-sector-turns')
    }
  })
})

describe('event 9', () => {
  test.each([
    ['hospitals-schools', 'gap-hit-deputy'],
    ['hospitals-deputy', 'gap-hit-schools'],
    ['schools-deputy', 'gap-hit-hospitals'],
  ])('funding %s plays only %s', (funding, version) => {
    for (const response of ['handle-in-house', 'outside-help']) {
      const { played } = play({ budget: 30, picks: { 'fund-two-of-three': funding, [version]: response } })
      expect(played.filter((id) => eventNine.includes(id))).toEqual([version])
    }
  })

  test('a hit sector drops in-house and rises with outside help', () => {
    const level = (response: string) => play({
      budget: 30,
      setup: (state) => { state.sectors.schools.level = 2 },
      // The two shortage events are kept away from the schools.
      picks: { 'fund-two-of-three': 'hospitals-deputy', 'gap-hit-schools': response, 'supplier-outage': 'borrow-agency-cover', 'gateway-flaw': 'leave-agencies' },
    }).state.sectors.schools.level
    expect(level('handle-in-house')).toBe(1)
    expect(level('outside-help')).toBe(3)
  })

  test('the deputy version changes no sector', () => {
    const effects = byId('gap-hit-deputy').choices.flatMap((option) => option.effects)
    expect(effects.some((effect) => effect.type === 'security')).toBe(false)
  })

  test('outside help is not offered without the budget', () => {
    const { offered } = play({ setup: (state) => { state.budget = 6 }, picks: { 'fund-two-of-three': 'hospitals-schools' } })
    expect(offered.get('gap-hit-deputy')).toEqual(['handle-in-house'])
  })
})

/** Plays a resigning game up to month 6, with trust, stress and budget set as given. */
function toResignation({ trust = 30, stress = 45, budget = 10 } = {}) {
  const state = createInitialState(1)
  while (state.month < 6) {
    playMonth(state, events, deciderFor(worstCalls))
    if (state.month === 5) {
      state.teammates.steve.trust = trust
      state.teammates.nadia.trust = 60
      state.teammates.tomas.trust = 60
      state.budget = budget
    }
    advanceMonth(state)
    // Keep the game from raising it early: these tests decide when it happens.
    delete state.facts['steve.resigning']
  }
  state.facts['steve.resigning'] = true
  state.stress = stress
  return state
}

function respond(state: GameState, ...responses: string[]) {
  const answers = [...responses]
  // The board-week choice also falls in month 6; these tests look at the resignation alone.
  const others = events.filter((item) => item.id !== 'board-week')
  playMonth(state, others, { choose: (item, choiceIds) => (item.handler === 'resignation' ? answers.shift() : choiceIds[0]), converse: () => undefined })
  return state
}

describe('the resignation', () => {
  const resignationEvent = byId('resignation')
  const offered = (state: GameState) => availableChoiceIds(state, resignationEvent)
  const option = (id: string) => resignationEvent.choices.find((item) => item.id === id)!
  const shown = (state: GameState, id: string) => choiceText(state, option(id), castEvent(state, resignationEvent))

  test('aggressive helps your review, collapses trust and others may leave', () => {
    const before = toResignation()
    const state = respond(toResignation(), 'aggressive')
    expect(state.teammates.steve.left).toBe(true)
    expect(state.teammates.tomas.trust).toBe(30)
    expect(state.publicTrust).toBeGreaterThan(before.publicTrust)

    const shaky = toResignation()
    shaky.teammates.tomas.trust = 45
    respond(shaky, 'aggressive', 'conciliatory')
    expect(shaky.teammates.tomas.left).toBe(true)
    expect(shaky.teammates.nadia.left).toBe(false)
  })

  test('at stress 70 or more the aggressive line changes', () => {
    expect(shown(toResignation({ stress: 69 }), 'aggressive').label).toBe('Blame Steve publicly')
    expect(shown(toResignation({ stress: 70 }), 'aggressive').label).toBe('You know what, fuck you, Steve.')
  })

  test('compromise keeps the lead at trust 40, costs budget and the team notices', () => {
    const state = respond(toResignation({ trust: 40 }), 'compromise')
    expect(state.teammates.steve.left).toBe(false)
    expect(state.budget).toBe(8)
    expect(state.teammates.nadia.trust).toBe(50)
    expect(state.teammates.tomas.trust).toBe(50)
  })

  test('compromise below trust 40 fails and costs nothing', () => {
    expect(shown(toResignation({ trust: 39 }), 'compromise').result).toContain('too little, too late')
    const state = respond(toResignation({ trust: 39 }), 'compromise')
    expect(state.teammates.steve.left).toBe(true)
    expect(state.budget).toBe(10)
    expect(state.teammates.nadia.trust).toBe(60)
  })

  test('compromise needs 2 budget to offer', () => {
    expect(offered(toResignation({ budget: 1 }))).not.toContain('compromise')
  })

  test('conciliatory lets the lead go and costs capability', () => {
    const before = toResignation()
    const state = respond(toResignation(), 'conciliatory')
    expect(state.teammates.steve.left).toBe(true)
    expect(state.teammates.tomas.left).toBe(false)
    expect(state.publicTrust).toBeLessThan(before.publicTrust)
  })

  test('investigate needs trust that is not broken', () => {
    expect(offered(toResignation({ trust: 20 }))).not.toContain('investigate')
    expect(offered(toResignation({ trust: 21 }))).toContain('investigate')
  })

  test('investigate costs only stress, then offers a second choice where the deal upsets nobody', () => {
    const before = toResignation({ trust: 55 })
    const state = respond(toResignation({ trust: 55 }), 'investigate', 'compromise')
    expect(state.causes.map((cause) => cause.eventId)).toContain('resignation-after-investigation')
    expect(state.teammates.steve.left).toBe(false)
    expect(state.budget).toBe(before.budget - 2)
    expect(state.publicTrust).toBe(respond(toResignation({ trust: 55 }), 'compromise').publicTrust)
    expect(state.stress).toBe(before.stress + 5)
    expect(state.teammates.nadia.trust).toBe(60)
  })

  test('investigating before a deal gives no worse a review than the deal alone', () => {
    const direct = respond(toResignation({ trust: 55 }), 'compromise')
    const informed = respond(toResignation({ trust: 55 }), 'investigate', 'compromise')
    expect(informed.publicTrust).toBe(direct.publicTrust)
    expect(informed.teammates.nadia.trust).toBeGreaterThan(direct.teammates.nadia.trust)
  })

  test('after investigating, aggressive still collapses trust', () => {
    const state = respond(toResignation({ trust: 55 }), 'investigate', 'aggressive')
    expect(state.teammates.steve.left).toBe(true)
    expect(state.teammates.nadia.trust).toBe(30)
    expect(state.teammates.tomas.trust).toBe(30)
  })

  test('after investigating, conciliatory lets the lead go and the team respects it', () => {
    const state = respond(toResignation({ trust: 55 }), 'investigate', 'conciliatory')
    expect(state.teammates.steve.left).toBe(true)
    expect(state.teammates.nadia.left).toBe(false)
    // Respected, but nobody's trust rises in a month someone leaves.
    expect(state.teammates.nadia.trust).toBe(state.teammates.nadia.startTrust)
    expect(state.teammates.tomas.trust).toBe(state.teammates.tomas.startTrust)
  })

  test('after investigating, a deal below trust 40 fails and costs nothing', () => {
    const state = toResignation({ trust: 39 })
    state.facts['steve.investigated'] = true
    const followUp = byId('resignation-after-investigation')
    const before = state.publicTrust
    applyChoice(state, followUp, followUp.choices.find((item) => item.id === 'compromise')!)
    expect(state.teammates.steve.left).toBe(true)
    expect(state.budget).toBe(10)
    expect(state.publicTrust).toBe(before)
  })
})

describe('final review', () => {
  const reviewState = (changes: (state: GameState) => void) => {
    const state = createInitialState(1)
    for (const sector of Object.values(state.sectors)) sector.level = 2
    state.publicTrust = 50
    changes(state)
    return state
  }

  const teamAt = (trust: number) => (state: GameState) => {
    for (const mate of Object.values(state.teammates)) mate.trust = trust
  }
  const exposed = (...ids: ('schools' | 'agencies')[]) => (state: GameState) => {
    for (const id of ids) state.sectors[id].level = 1
  }

  test.each([
    ['confirmed', () => {}],
    // One sector can be lost to a shortage without it counting against the player.
    ['confirmed', exposed('schools')],
    ['extended', (state: GameState) => { state.publicTrust = 49 }],
    ['extended', exposed('schools', 'agencies')],
    ['extended', (state: GameState) => { state.teammates.steve.left = true }],
    ['confirmed', teamAt(45)],
    ['extended', teamAt(44)],
    ['confirmed', (state: GameState) => { state.teammates.nadia.strain = 59 }],
    ['extended', (state: GameState) => { state.teammates.nadia.strain = 60 }],
    // Someone the player has blamed in public still holds it against them.
    ['confirmed', (state: GameState) => { state.teammates.steve.trust = 30; state.teammates.nadia.trust = 60 }],
    ['extended', (state: GameState) => { state.teammates.steve.trust = 29; state.teammates.nadia.trust = 60 }],
    ['fired', (state: GameState) => { state.publicTrust = 29 }],
    ['fired', (state: GameState) => { state.publicTrust = 44; exposed('schools', 'agencies')(state) }],
    ['fired', (state: GameState) => { exposed('schools', 'agencies')(state); state.teammates.steve.left = true }],
    // A team that is both worn out and unconvinced ends the job by itself.
    ['fired', (state: GameState) => { teamAt(44)(state); state.teammates.nadia.strain = 60 }],
  ])('%s', (expected, changes) => {
    expect(verdict(reviewState(changes))).toBe(expected)
  })

  test('all three verdicts are reached by playing', () => {
    const results = new Set<string>()
    for (let seed = 0; seed < 50; seed += 1) {
      results.add(verdict(play({ ...worstCalls, seed }).state))
      results.add(verdict(play({ ...bestCalls, seed }).state))
      results.add(verdict(play({ ...firingCalls, seed }).state))
      results.add(verdict(play({ ...confirmingCalls, seed }).state))
    }
    expect(results).toEqual(new Set(['confirmed', 'extended', 'fired']))
  })

  test('it quotes the three biggest choices and reveals sectors', () => {
    const { state } = play(worstCalls)
    const { causes } = finalReview(state)
    expect(causes).toHaveLength(3)
    const best = [...state.causes].map((cause) => cause.score).sort((a, b) => b - a).slice(0, 3)
    expect(causes.map((cause) => cause.score)).toEqual(best)
    expect(causes.every((cause) => !cause.cause.includes('{'))).toBe(true)
    expect(Object.values(state.sectors).every((sector) => sector.revealed)).toBe(true)
  })
})

describe('a different incident lead', () => {
  const roles = { incidentLead: 'nadia', partnerLead: 'steve', junior: 'tomas' } as const
  const signature = ['hospital-ransomware', 'gone-quiet', 'resignation', 'resignation-after-investigation']

  test('no other event names Steve', () => {
    for (const item of events.filter((candidate) => !signature.includes(candidate.id))) {
      expect(JSON.stringify(item), item.id).not.toMatch(/Steve/)
    }
  })

  test('every event plays with the new cast', () => {
    for (const calls of [worstCalls, bestCalls]) {
      const { state, played } = play({ ...calls, roles, budget: 30 })
      expect(state.ended).toBe(true)
      if (state.ending !== 'burnout') expect(played.at(-1)).toBe('probation-review')
    }
    const { state, played } = play({ ...worstCalls, roles })
    expect(played).toContain('resignation')
    expect(state.teammates.nadia.left).toBe(true)
    expect(state.facts['nadia.resigning']).toBe(true)
  })

  test('every line renders with names filled in', () => {
    const state = createInitialState(1, '1.0.0', roles)
    for (const item of events) {
      const cast = castEvent(state, item)
      const lines = [renderText(item.title, cast), renderText(item.text, cast)]
      for (const option of item.choices) lines.push(...Object.values(choiceText(state, option, cast)))
      for (const line of lines) expect(line, item.id).not.toMatch(/\{/)
    }
  })

})

describe('conversation extras', () => {
  const revealed = (state: GameState) => Object.entries(state.sectors).filter(([, sector]) => sector.revealed).map(([id]) => id)
  const talkTo = (who: string, state: GameState) => {
    const item = byId(`talk-${who}-month-2`)
    applyChoice(state, item, item.choices[0])
    return revealed(state)
  }

  test('the partner lead reveals one unknown sector', () => {
    expect(talkTo('partner', createInitialState(1))).toEqual(['hospitals'])
    const known = createInitialState(1)
    known.sectors.hospitals.revealed = true
    expect(talkTo('partner', known)).toEqual(['hospitals', 'schools'])
  })

  test('no one else reveals a sector', () => {
    expect(talkTo('lead', createInitialState(1))).toEqual([])
    expect(talkTo('junior', createInitialState(1))).toEqual([])
  })
})

describe('the ransom question', () => {
  const answers = ['advise-against', 'advise-pay', 'their-call']

  test('follows the day-one ransomware, before the team meets', () => {
    expect(play().played.slice(0, 3)).toEqual(['hospital-ransomware', 'ransom-demand', 'meet-the-team'])
  })

  test.each(answers)('%s is offered, and only advising payment costs the lead\'s trust', (answer) => {
    const item = byId('ransom-demand')
    const state = createInitialState(1)
    const before = structuredClone(state.teammates.steve)
    expect(availableChoiceIds(state, item)).toEqual(answers)
    applyChoice(state, item, item.choices.find((option) => option.id === answer)!)
    const lost = answer === 'advise-pay' ? balance.effectSizes.small : 0
    expect(state.teammates.steve).toEqual({ ...before, trust: before.trust - lost })
  })
})

test('insisting on the hospital rules pleases the lead and costs the partner\'s trust', () => {
  const item = byId('hospital-pushback')
  const state = createInitialState(1)
  const { steve, nadia } = structuredClone(state.teammates)
  applyChoice(state, item, item.choices.find((option) => option.id === 'insist')!)
  expect(state.teammates.steve.trust).toBe(steve.trust + balance.effectSizes.small)
  expect(state.teammates.nadia.trust).toBe(nadia.trust - balance.effectSizes.small)
})

describe.each([
  ['supplier-outage', 3],
  ['gateway-flaw', 4],
])('%s: not enough to go round', (id, month) => {
  const item = byId(id)
  const stateAt = (level: number) => {
    const state = createInitialState(1)
    state.month = month
    for (const sector of Object.values(state.sectors)) sector.level = level
    return state
  }
  const total = (state: GameState) => Object.values(state.sectors).reduce((sum, sector) => sum + sector.level, 0)

  test(`plays in month ${month}`, () => {
    const { state } = play()
    expect(state.causes.find((cause) => cause.eventId === id)?.month).toBe(month)
  })

  test.each(item?.choices.map((option) => option.id) ?? ['missing'])('%s leaves exactly one sector worse off', (answer) => {
    const state = stateAt(2)
    const lead = structuredClone(state.teammates.steve)
    applyChoice(state, item, item.choices.find((option) => option.id === answer)!)
    expect(total(state)).toBe(5)
    // Only leaving the agencies unwatched for the supplier costs the lead's trust.
    const lost = answer === 'borrow-agency-cover' ? balance.effectSizes.small : 0
    expect(state.teammates.steve).toEqual({ ...lead, trust: lead.trust - lost })
    expect(state.budget).toBe(10)
  })

  test.each(item?.choices.map((option) => option.id) ?? ['missing'])('%s costs the same public trust when the sector cannot fall further', (answer) => {
    const exposed = stateAt(1)
    const patchy = stateAt(2)
    for (const state of [exposed, patchy]) applyChoice(state, item, item.choices.find((option) => option.id === answer)!)
    expect(exposed.publicTrust).toBe(patchy.publicTrust)
  })
})

describe('the gateway flaw costs public trust by who is left to send', () => {
  const item = byId('gateway-flaw')
  // The sectors left alone, with the team whole and when it is short.
  const leaves = {
    'leave-hospitals': [['hospitals'], ['hospitals', 'agencies']],
    'leave-schools': [['schools'], ['hospitals', 'schools']],
    'leave-agencies': [['agencies'], ['schools', 'agencies']],
  } as const
  const cost = (id: string, gone: readonly ('nadia' | 'tomas')[], weak: readonly string[], level: number, response = 2) => {
    const state = createInitialState(1)
    state.month = 4
    for (const [sector, value] of Object.entries(state.sectors)) value.level = weak.includes(sector) ? level : 3
    state.teammates.tomas.skill.response = response
    for (const mate of gone) {
      state.teammates[mate].left = true
      state.facts[`${mate}.quit`] = true
    }
    const before = state.publicTrust
    applyChoice(state, item, item.choices.find((option) => option.id === id)!)
    return before - state.publicTrust
  }
  const teams = [[[], 5], [['nadia'], 10], [['tomas'], 10], [['nadia', 'tomas'], 20]] as const

  describe.each(Object.entries(leaves))('%s', (id, [whole, short]) => {
    test.each(teams)('without %j it costs %i, once, unless every sector left is Solid', (gone, expected) => {
      const left: readonly string[] = gone.length ? short : whole
      const covered = ['hospitals', 'schools', 'agencies'].filter((sector) => !left.includes(sector))
      for (const response of [2, 3]) {
        for (const level of [1, 2]) {
          for (const sector of left) expect(cost(id, gone, [sector], level, response), sector).toBe(expected)
          expect(cost(id, gone, left, level, response)).toBe(expected)
          expect(cost(id, gone, covered, level, response)).toBe(0)
        }
      }
    })
  })
})

describe('the door left open', () => {
  const doors = ['hospitals', 'schools', 'agencies'] as const

  test.each(doors)('leaving the %s in month 4 always brings the breach there in month 5', (sector) => {
    for (let seed = 0; seed < 20; seed += 1) {
      const { state } = play({ seed, picks: { 'gateway-flaw': `leave-${sector}` } })
      const crises = state.causes.filter((cause) => cause.eventId.startsWith('open-door-'))
      expect(crises.map((cause) => [cause.eventId, cause.month])).toEqual([[`open-door-${sector}`, 5]])
    }
  })

  test.each(doors)('%s: every answer is free, costs something and leaves the lead alone', (sector) => {
    const item = byId(`open-door-${sector}`)
    // The public forgives more when it is the schools.
    const least: Record<string, number> = sector === 'schools' ? { 'shut-down': 10, 'keep-running': 15 } : {}
    for (const level of [1, 2]) {
      for (const option of item.choices) {
        const state = createInitialState(1)
        state.month = 5
        state.budget = 0
        state.sectors[sector].level = level
        const before = structuredClone(state)
        expect(availableChoiceIds(state, item)).toContain(option.id)
        applyChoice(state, item, option)
        expect(state.teammates.steve).toEqual(before.teammates.steve)
        expect(state.publicTrust).toBeLessThanOrEqual(before.publicTrust)
        const publicCost = before.publicTrust - state.publicTrust
        const strainCost = state.teammates.nadia.strain - before.teammates.nadia.strain
          + state.teammates.tomas.strain - before.teammates.tomas.strain
        expect(publicCost + strainCost + 10 * (level - state.sectors[sector].level), option.id).toBeGreaterThanOrEqual(least[option.id] ?? 20)
      }
    }
  })
})

test('planning outreach helps only while the public is unsure, and says so', () => {
  const item = byId('talk-partner-month-2')
  const outreach = item.choices.find((option) => option.id === 'plan-outreach')!
  const at = (publicTrust: number) => {
    const state = createInitialState(1)
    state.publicTrust = publicTrust
    const { tradeoff } = choiceText(state, outreach, castEvent(state, item))
    applyChoice(state, item, outreach)
    return { gain: state.publicTrust - publicTrust, tradeoff }
  }
  expect(at(59).gain).toBe(5)
  expect(at(60).gain).toBe(0)
  expect(at(60).tradeoff).not.toBe(at(59).tradeoff)
})
