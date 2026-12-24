import { describe, expect, test } from 'vitest'
import { validateEvents } from '../../scripts/check-content'
import {
  advanceMonth,
  applyChoice,
  availableChoiceIds,
  castEvent,
  createInitialState,
  deserializeSave,
  eventQualifies,
  matchesCondition,
  nextEvent,
  renderText,
  playMonth,
  playSixMonths,
  serializeSave,
  type GameState,
} from '../../src/sim'
import { choice, event, talks } from './fixtures'

function stateInMonth(month: number, seed = 1): GameState {
  const state = createInitialState(seed)
  state.month = month
  return state
}

const always = { choose: () => 'go', converse: () => 'talk-partner' }

describe('event selection', () => {
  test('1: a role-based fact in `when` matches the person cast', () => {
    const state = stateInMonth(3)
    const followUp = event('e6', { when: { month: [3, 3], facts: ['junior.in_training'] } })
    const blocked = event('no', { when: { month: [3, 3], notFacts: ['junior.in_training'] } })
    expect(eventQualifies(state, followUp)).toBe(false)
    state.facts['tomas.in_training'] = true
    expect(eventQualifies(state, followUp)).toBe(true)
    expect(eventQualifies(state, blocked)).toBe(false)
  })

  test('2: a choice can unlock another event in the same month', () => {
    const state = stateInMonth(3)
    const train = event('e5', { choices: [choice('go', [{ type: 'remember', fact: 'junior.in_training' }])] })
    const leave = event('e6', { when: { month: [3, 3], facts: ['junior.in_training'] } })
    playMonth(state, [train, leave], { e5: 'go', e6: 'go' })
    expect(state.causes.map((cause) => cause.eventId)).toEqual(['e5', 'e6'])
  })

  test('a month resumes after a save without replaying events', () => {
    const events = [event('a'), event('b')]
    const state = stateInMonth(2)
    applyChoice(state, events[0], events[0].choices[0])
    const restored = deserializeSave(serializeSave(state), '1.0.0')
    expect(nextEvent(restored, events)?.id).toBe('b')
  })
})

describe('month-end rules', () => {
  const strainAfter = (month: number, facts: string[] = [], busy = true): number => {
    const state = stateInMonth(month)
    for (const fact of facts) state.facts[fact] = true
    if (busy) state.busy.teammates.steve = true
    advanceMonth(state)
    return state.teammates.steve.strain
  }

  test('3: strain drifts up 5 without a deputy, and 0 from month 3 with one', () => {
    expect(strainAfter(2)).toBe(40)
    expect(strainAfter(2, ['deputy_funded'])).toBe(40)
    expect(strainAfter(3, ['deputy_funded'])).toBe(35)
  })

  test('3: drift affects only the incident lead', () => {
    const state = stateInMonth(2)
    state.busy.teammates = { steve: true, nadia: true, tomas: true }
    advanceMonth(state)
    expect(state.teammates.nadia.strain).toBe(20)
    expect(state.teammates.tomas.strain).toBe(20)
  })

  test('3: a trained junior relieves the incident lead in months 4 and 5', () => {
    expect(strainAfter(3, ['tomas.trained'])).toBe(40)
    expect(strainAfter(4, ['tomas.trained'])).toBe(35)
    expect(strainAfter(5, ['tomas.trained'])).toBe(35)
  })

  test('3: training ends after one month and raises response', () => {
    const state = stateInMonth(3)
    state.facts['tomas.in_training'] = true
    advanceMonth(state)
    expect(state.facts['tomas.in_training']).toBeUndefined()
    expect(state.facts['tomas.trained']).toBe(true)
    expect(state.teammates.tomas.skill.response).toBe(3)
  })

  test('4: quiet-month relief and drift apply only in months 2-5', () => {
    for (const month of [1, 6]) {
      const state = stateInMonth(month)
      advanceMonth(state)
      expect(state.stress).toBe(45)
      expect(state.teammates.steve.strain).toBe(35)
    }
  })

  test('3 and 4: six idle months match the plan', () => {
    const state = createInitialState(1)
    playSixMonths(state, [], {})
    expect(state.teammates.steve.strain).toBe(35)
    expect(state.stress).toBe(25)
    expect(state.teammates.nadia.strain).toBe(0)
  })

  test('busy work blocks relief for one month only', () => {
    const state = stateInMonth(2)
    const incident = event('i', { when: { month: [2, 2] }, choices: [choice('go', [{ type: 'busy', who: 'lead' }, { type: 'busy', who: 'player' }])] })
    playMonth(state, [incident], always)
    advanceMonth(state)
    expect(state.teammates.steve.strain).toBe(40)
    expect(state.stress).toBe(45)
    advanceMonth(state)
    expect(state.teammates.steve.strain).toBe(40)
    expect(state.stress).toBe(40)
  })

  test('10: a fact scheduled for one month later is present next month', () => {
    const state = stateInMonth(2)
    const source = event('s', { choices: [choice('go', [{ type: 'schedule', fact: 'later', months: 1 }])] })
    applyChoice(state, source, source.choices[0])
    expect(state.facts.later).toBeUndefined()
    advanceMonth(state)
    expect(state.month).toBe(3)
    expect(state.facts.later).toBe(true)
  })
})

describe('5: conversations', () => {
  test('one conversation changes the chosen and neglected teammates', () => {
    const state = stateInMonth(2)
    playMonth(state, talks, { 'talk-partner': 'go' })
    expect(state.causes.map((cause) => cause.eventId)).toEqual(['talk-partner'])
    expect(state.teammates.nadia).toMatchObject({ strain: 15, trust: 60 })
    expect(state.teammates.steve).toMatchObject({ strain: 35, trust: 37 })
    expect(state.teammates.tomas).toMatchObject({ strain: 20, trust: 47 })
  })

  test('choosing none or several is an error', () => {
    expect(() => playMonth(stateInMonth(2), talks, {})).toThrow(/exactly one conversation/)
    expect(() => playMonth(stateInMonth(2), talks, { 'talk-lead': 'go', 'talk-junior': 'go' })).toThrow(/exactly one conversation/)
  })

  test('there are none in months 1 and 6', () => {
    const anyMonth = talks.map((item) => ({ ...item, when: { month: [1, 6] } }))
    for (const month of [1, 6]) {
      const state = stateInMonth(month)
      playMonth(state, anyMonth, {})
      expect(state.causes).toEqual([])
    }
  })

  test('a junior in training cannot be chosen and loses no trust', () => {
    const state = stateInMonth(3)
    state.facts['tomas.in_training'] = true
    expect(() => playMonth(structuredClone(state), talks, { 'talk-junior': 'go' })).toThrow(/exactly one conversation/)
    playMonth(state, talks, { 'talk-lead': 'go' })
    expect(state.teammates.tomas.trust).toBe(50)
    expect(state.teammates.nadia.trust).toBe(47)
  })
})

describe('6: casting', () => {
  test('state-based roles follow the state', () => {
    const state = createInitialState(1)
    state.teammates.nadia.strain = 90
    state.teammates.tomas.trust = 5
    state.sectors = {
      hospitals: { level: 2, revealed: false },
      schools: { level: 3, revealed: false },
      agencies: { level: 1, revealed: false },
    }
    const cast = castEvent(state, event('c', { cast: { a: 'mostStrained', b: 'leastTrusted', s: 'weakestSector' } }))
    expect(cast).toEqual({ a: 'nadia', b: 'tomas', s: 'agencies' })
  })

  test('sector ties break in the order hospitals, schools, agencies', () => {
    const state = createInitialState(1)
    state.sectors.hospitals.level = 2
    state.sectors.schools.level = 1
    state.sectors.agencies.level = 1
    expect(castEvent(state, event('c', { cast: { s: 'weakestSector' } })).s).toBe('schools')
  })

  test('the cast stays fixed while a choice is applied', () => {
    const state = createInitialState(1)
    state.teammates.steve.strain = 25
    const rest = event('r', {
      cast: { tired: 'mostStrained' },
      choices: [choice('go', [{ type: 'strain', who: 'tired', size: '-large' }, { type: 'trust', who: 'tired', size: 'medium' }])],
    })
    applyChoice(state, rest, rest.choices[0])
    expect(state.teammates.steve).toMatchObject({ strain: 10, trust: 50 })
  })

  test('a different incident lead takes the role, its effects and its drift', () => {
    const state = createInitialState(1, '1.0.0', { incidentLead: 'nadia', partnerLead: 'steve', junior: 'tomas' })
    state.month = 2
    const incident = event('i', { choices: [choice('go', [{ type: 'strain', who: 'lead', size: 'large' }, { type: 'busy', who: 'lead' }])] })
    playMonth(state, [incident], { i: 'go' })
    advanceMonth(state)
    expect(state.teammates.nadia.strain).toBe(40)
    expect(state.teammates.steve.strain).toBe(30)
  })

  test('sector effects can target the cast sector', () => {
    const state = createInitialState(1)
    state.sectors.hospitals.level = 2
    state.sectors.schools.level = 1
    const hit = event('h', {
      cast: { target: 'weakestSector' },
      choices: [choice('go', [{ type: 'security', sector: 'target', amount: 1 }, { type: 'reveal', sector: 'target' }])],
    })
    applyChoice(state, hit, hit.choices[0])
    expect(state.sectors.schools).toEqual({ level: 2, revealed: true })
  })
})

describe('7: pool events', () => {
  const pool = (id: string, extra: object = {}) => event(id, { kind: 'pool', when: { month: [1, 6] }, ...extra })
  const playPools = (seed: number, pools: ReturnType<typeof pool>[]) => {
    const state = createInitialState(seed)
    playSixMonths(state, pools, always)
    return state.causes
  }

  test('each game draws two different events, at most one a month, in months 2-5', () => {
    const months = new Set<number>()
    const ids = new Set<string>()
    for (let seed = 0; seed < 300; seed += 1) {
      const causes = playPools(seed, [pool('a'), pool('b'), pool('c')])
      expect(causes).toHaveLength(2)
      expect(new Set(causes.map((cause) => cause.eventId)).size).toBe(2)
      expect(new Set(causes.map((cause) => cause.month)).size).toBe(2)
      for (const cause of causes) {
        months.add(cause.month)
        ids.add(cause.eventId)
      }
    }
    expect([...months].sort()).toEqual([2, 3, 4, 5])
    expect([...ids].sort()).toEqual(['a', 'b', 'c'])
  })

  test('a cooldown keeps an event away for that many months', () => {
    let repeats = 0
    for (let seed = 0; seed < 300; seed += 1) {
      const months = playPools(seed, [pool('a', { cooldown: 1 })]).map((cause) => cause.month)
      if (months.length === 2) {
        repeats += 1
        expect(months[1] - months[0]).toBeGreaterThan(1)
      }
    }
    expect(repeats).toBeGreaterThan(0)
  })
})

describe('8: cause log', () => {
  test('scores reflect effect size and skip effects that did not apply', () => {
    const state = createInitialState(1)
    const source = event('s', {
      choices: [
        choice('small', [{ type: 'stress', size: 'small' }]),
        choice('severe', [{ type: 'strain', who: 'lead', size: '-severe' }]),
        choice('skipped', [{ type: 'stress', size: 'small' }, { type: 'stress', size: 'severe', if: { facts: ['never'] } }]),
      ],
    })
    for (const option of source.choices) applyChoice(state, source, option)
    const [small, severe, skipped] = state.causes.map((cause) => cause.score)
    expect(severe).toBe(small * 4)
    expect(skipped).toBe(small)
  })

  test('causes store real names and who was cast', () => {
    const state = createInitialState(1)
    state.teammates.nadia.strain = 90
    const source = event('s', {
      cast: { tired: 'mostStrained', target: 'weakestSector' },
      choices: [choice('go', [], { cause: '{tired} covered {sector}.' })],
    })
    state.sectors.hospitals.level = 1
    applyChoice(state, source, source.choices[0])
    expect(state.causes[0]).toMatchObject({
      cause: 'Nadia covered hospitals.',
      cast: { tired: 'nadia', target: 'hospitals' },
    })
  })

  test('a matching variant replaces the cause', () => {
    const state = createInitialState(1)
    state.stress = 70
    const source = event('s', {
      choices: [choice('go', [], { variants: [{ if: { value: { name: 'stress', above: 69 } }, cause: 'You snapped at {lead}.' }] })],
    })
    applyChoice(state, source, source.choices[0])
    expect(state.causes[0].cause).toBe('You snapped at Steve.')
  })
})

describe('pronoun tokens', () => {
  const cast = { lead: 'steve', partner: 'nadia', target: 'schools' } as const

  test('follow whoever is cast, with a capital form for sentence starts', () => {
    expect(renderText('{lead.Subject} said {lead.possessive} piece.', cast)).toBe('He said his piece.')
    expect(renderText('{partner.Subject} knows {partner.subject} can. Ask {partner.object}.', cast)).toBe('She knows she can. Ask her.')
    expect(renderText('{partner.Possessive} notes', cast)).toBe('Her notes')
  })

  test('the content check rejects unknown forms and non-teammates', () => {
    const errorsFor = (text: string) =>
      validateEvents([event('x', { cast: { lead: 'incidentLead', target: 'weakestSector' }, text })])
        .filter((error) => error.includes('unknown text token'))
    expect(errorsFor('{lead.subject} {lead.Object} {lead.possessive}')).toEqual([])
    expect(errorsFor('{lead.reflexive}')).toHaveLength(1)
    expect(errorsFor('{target.subject}')).toHaveLength(1)
    expect(errorsFor('{nobody.subject}')).toHaveLength(1)
  })
})

describe('9: content checks', () => {
  const errorsFor = (effects: unknown[]) =>
    validateEvents([event('x', { choices: [choice('go', effects)] })]).filter((error) => error.includes('unknown target') || error.includes('unknown sector'))

  test('the player can be busy, but has no strain', () => {
    expect(errorsFor([{ type: 'busy', who: 'player' }])).toEqual([])
    expect(errorsFor([{ type: 'strain', who: 'player', size: 'small' }])).toHaveLength(1)
  })

  test('targets must be cast names of the right kind', () => {
    expect(errorsFor([{ type: 'strain', who: 'incidentLead', size: 'small' }])).toHaveLength(1)
    expect(errorsFor([{ type: 'security', sector: 'lead', amount: 1 }])).toHaveLength(1)
    expect(errorsFor([{ type: 'security', sector: 'schools', amount: 1 }])).toEqual([])
  })
})

describe('11: skill rules', () => {
  const breach = event('b', { choices: [choice('go', [], { handledBy: 'junior' })] })

  test('response 3 or more covers an incident', () => {
    const state = stateInMonth(4)
    state.teammates.tomas.skill.response = 3
    applyChoice(state, breach, breach.choices[0])
    expect(state.teammates.steve.strain).toBe(35)
    expect(state.stress).toBe(45)
    expect(state.busy).toEqual({ player: false, teammates: {} })
  })

  test('response below 3 escalates to the incident lead and the player', () => {
    const state = stateInMonth(4)
    applyChoice(state, breach, breach.choices[0])
    expect(state.teammates.steve.strain).toBe(40)
    expect(state.stress).toBe(55)
    expect(state.busy).toEqual({ player: true, teammates: { steve: true } })
  })

  test('conditions can check trust, strain, skill and security', () => {
    const state = createInitialState(1)
    state.sectors.schools.level = 2
    const cast = castEvent(state, event('c'))
    const matches = (condition: Parameters<typeof matchesCondition>[2]) => matchesCondition(state, cast, condition)
    expect(matches({ people: [{ who: 'lead', stat: 'trust', above: 39 }] })).toBe(true)
    expect(matches({ people: [{ who: 'lead', stat: 'trust', above: 40 }] })).toBe(false)
    expect(matches({ people: [{ who: 'lead', stat: 'strain', below: 36 }, { who: 'junior', stat: 'response', above: 2 }] })).toBe(false)
    expect(matches({ sectors: [{ sector: 'schools', above: 1, below: 3 }] })).toBe(true)
  })
})

describe('strict play', () => {
  test('12: the game stops at `end` and keeps the result', () => {
    const state = createInitialState(1)
    const last = event('last', { when: { month: [2, 2] }, choices: [choice('go', [{ type: 'end', result: 'probation' }])] })
    playSixMonths(state, [last, event('after', { when: { month: [2, 6] } })], always)
    expect(state.causes.map((cause) => cause.eventId)).toEqual(['last'])
    expect(state).toMatchObject({ ended: true, ending: 'probation', month: 2 })
    advanceMonth(state)
    expect(state.month).toBe(2)
  })

  test('13: a missing choice is an error', () => {
    expect(() => playMonth(createInitialState(1), [event('e')], {})).toThrow(/No choice made for event "e"/)
  })

  test('14: unavailable and unaffordable choices are not offered', () => {
    const state = createInitialState(1)
    state.budget = 1
    const source = event('e', {
      choices: [
        choice('free'),
        choice('locked', [], { requires: { facts: ['junior.trained'] } }),
        choice('costly', [], { cost: 2 }),
      ],
    })
    expect(availableChoiceIds(state, source)).toEqual(['free'])
    state.facts['tomas.trained'] = true
    state.budget = 2
    expect(availableChoiceIds(state, source)).toEqual(['free', 'locked', 'costly'])
  })
})
