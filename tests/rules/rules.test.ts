import { describe, expect, test } from 'vitest'
import {
  applyChoice,
  applyEffect,
  castEvent,
  createInitialState,
  deserializeSave,
  effectSize,
  playSixMonths,
  serializeSave,
  type Decider,
} from '../../src/sim'
import { choice, event, talks } from './fixtures'

const months = [1, 2, 3, 4, 5, 6]
const stories = months.map((month) => event(`story-${month}`, {
  when: { month: [month, month] },
  choices: [
    choice('free', [{ type: 'stress', size: 'small' }]),
    choice('paid', [{ type: 'publicTrust', size: 'small' }], { cost: 1 }),
  ],
}))
const pools = ['a', 'b', 'c'].map((id) => event(`pool-${id}`, { kind: 'pool', when: { month: [2, 5] } }))
const content = [...stories, ...pools, ...talks]

const decider: Decider = {
  choose: (item, choiceIds) => (item.id === 'story-2' ? 'paid' : choiceIds[0]),
  converse: (_, state) => (state.month % 2 === 0 ? 'talk-lead' : 'talk-junior'),
}

describe('Phase 1B rules', () => {
  test('same seed, choices and content version create identical states', () => {
    const play = (seed: number) => playSixMonths(createInitialState(seed), content, decider)
    expect(play(12345)).toEqual(play(12345))
    const poolRuns = new Set(months.map((seed) => JSON.stringify(play(seed).causes)))
    expect(poolRuns.size).toBeGreaterThan(1)
  })

  test('fixture events can be played through all six months', () => {
    const state = playSixMonths(createInitialState(7), content, decider)
    expect(state.month).toBe(6)
    expect(state.budget).toBe(9)
    expect(state.causes).toHaveLength(6 + 2 + 4)
  })

  test('a run continues from the current month', () => {
    const state = createInitialState(7)
    state.month = 4
    playSixMonths(state, stories, decider)
    expect(state.causes.map((cause) => cause.month)).toEqual([4, 5, 6])
  })

  test('a story event plays once even if its month range is longer', () => {
    const state = playSixMonths(createInitialState(1), [event('long')], { 1: { long: 'go' } })
    expect(state.causes).toHaveLength(1)
  })

  test('unaffordable choices are refused and budget stays at zero or more', () => {
    const state = createInitialState(1)
    state.budget = 0
    expect(() => applyChoice(state, stories[0], stories[0].choices[1])).toThrow(/costs 1 budget/)
    applyEffect(state, {}, { type: 'budget', amount: -2 })
    expect(state.budget).toBe(0)
  })
})

describe('effects', () => {
  test('sizes map to the balance values', () => {
    expect(['small', 'medium', 'large', 'severe', '-large'].map(effectSize)).toEqual([5, 10, 15, 20, -15])
  })

  test('strain and stress change by the size and stay within 0-100', () => {
    const state = createInitialState(1)
    const cast = castEvent(state, event('e'))
    applyEffect(state, cast, { type: 'strain', who: 'lead', size: 'large' })
    applyEffect(state, cast, { type: 'stress', size: 'medium' })
    expect(state.teammates.steve.strain).toBe(50)
    expect(state.stress).toBe(55)
    for (let i = 0; i < 10; i += 1) applyEffect(state, cast, { type: 'strain', who: 'lead', size: 'severe' })
    expect(state.teammates.steve.strain).toBe(100)
  })

  test('a skill effect changes only the skill it names', () => {
    const state = createInitialState(1)
    const cast = castEvent(state, event('e'))
    applyEffect(state, cast, { type: 'skill', who: 'partner', skill: 'response', amount: 1 })
    applyEffect(state, cast, { type: 'skill', who: 'lead', skill: 'analysis', amount: 9 })
    expect(state.teammates.nadia.skill).toEqual({ response: 4, outreach: 4, analysis: 3 })
    expect(state.teammates.steve.skill).toEqual({ response: 4, outreach: 2, analysis: 5 })
  })

  test('an unknown target is an error', () => {
    const state = createInitialState(1)
    expect(() => applyEffect(state, {}, { type: 'strain', who: 'lead', size: 'small' })).toThrow(/not a teammate/)
  })

  test('accepting a recommendation reduces strain', () => {
    const state = createInitialState(1)
    const advice = event('advice', { choices: [choice('go', [], { recommendedBy: 'partner' })] })
    applyChoice(state, advice, advice.choices[0])
    expect(state.teammates.nadia.strain).toBe(15)
    expect(state.teammates.steve.strain).toBe(35)
  })
})

describe('saves', () => {
  test('save round trip preserves state', () => {
    const state = createInitialState(99, '1.0.0')
    playSixMonths(state, content, decider)
    const restored = deserializeSave(serializeSave(state), '1.0.0')
    expect(restored).toEqual(state)
  })

  test('save refuses incompatible save and content versions', () => {
    const state = createInitialState(99, '1.0.0')
    expect(() => deserializeSave(JSON.stringify({
      saveVersion: 999,
      contentVersion: '1.0.0',
      state: state,
    }), '1.0.0')).toThrow(/Incompatible save/)

    expect(() => deserializeSave(serializeSave(state), '2.0.0')).toThrow(/content version changed/)
  })

  test('save refuses malformed JSON or state', () => {
    expect(() => deserializeSave('{not json', '1.0.0')).toThrow()
    expect(() => deserializeSave('{"saveVersion":1}', '1.0.0')).toThrow(/Incompatible save/)
  })
})
