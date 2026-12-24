import { describe, expect, test } from 'vitest'
import { eventSchema } from '../../src/content/schema'
import {
  applyChoice,
  applyConversation,
  applyQuietMonth,
  advanceMonth,
  createInitialState,
  deserializeSave,
  playSixMonths,
  serializeSave,
  applyEffect,
  effectSize,
} from '../../src/sim'

function fixtureEvent() {
  return eventSchema.parse({
    id: 'fixture-event',
    status: 'draft',
    kind: 'story',
    title: 'Fixture',
    when: { month: [1, 6] },
    cast: { lead: 'incidentLead', junior: 'junior' },
    text: '{lead} and {junior} face a fixture.',
    choices: [
      {
        id: 'free',
        label: 'Continue',
        tradeoff: 'A simple fixture choice.',
        result: 'The fixture advances.',
        cause: 'You chose the fixture.',
        effects: [{ type: 'stress', size: 'small' }],
      },
      {
        id: 'paid',
        label: 'Pay',
        tradeoff: 'Spend one point.',
        result: 'The fixture is funded.',
        cause: 'You paid for the fixture.',
        cost: 1,
        effects: [{ type: 'budget', amount: -1 }],
      },
    ],
  })
}

describe('Phase 1B rules', () => {
  test('same seed, choices and content version create identical states', () => {
    const event = fixtureEvent()
    const first = createInitialState(12345, '1.0.0')
    const second = createInitialState(12345, '1.0.0')

    for (let month = 1; month <= 6; month += 1) {
      playSixMonths(first, [event], { [month]: { 'fixture-event': 'free' } })
      playSixMonths(second, [event], { [month]: { 'fixture-event': 'free' } })
    }

    expect(first).toEqual(second)
  })

  test('fixture events can be played through all six months', () => {
    const event = fixtureEvent()
    const state = createInitialState(7, '1.0.0')
    const selections = {
      1: { 'fixture-event': 'free' },
      2: { 'fixture-event': 'paid' },
      3: { 'fixture-event': 'free' },
      4: { 'fixture-event': 'free' },
      5: { 'fixture-event': 'free' },
      6: { 'fixture-event': 'free' },
    }

    playSixMonths(state, [event], selections)

    expect(state.month).toBe(6)
    expect(state.causes).toHaveLength(6)
  })

  test('budget cannot go below zero and choices are disabled by cost', () => {
    const event = fixtureEvent()
    const state = createInitialState(1, '1.0.0')
    state.budget = 0

    expect(() => applyChoice(state, event, event.choices[1])).toThrow(/costs 1 budget/)
  })

  test('scheduled facts become present on their due month', () => {
    const state = createInitialState(1, '1.0.0')
    state.scheduled.push({ fact: 'fixture.ready', dueMonth: 3 })
    state.month = 2
    advanceMonth(state)
    expect(state.facts['fixture.ready']).not.toBe(true)
    state.month = 3
    advanceMonth(state)
    expect(state.facts['fixture.ready']).toBe(true)
  })
})

describe('stress and strain table', () => {
  test('effect sizes map to the balance values', () => {
    expect(effectSize('small')).toBe(5)
    expect(effectSize('medium')).toBe(10)
    expect(effectSize('large')).toBe(15)
    expect(effectSize('severe')).toBe(20)
  })

  test('high-risk lead and taking over add strain and stress', () => {
    const event = fixtureEvent()
    const state = createInitialState(1)
    applyEffect(state, event, { type: 'strain', who: 'lead', size: 'large' })
    applyEffect(state, event, { type: 'stress', size: 'large' })
    expect(state.teammates.steve.strain).toBe(50)
    expect(state.stress).toBe(60)
  })

  test('shared high-risk work adds strain and player stress', () => {
    const event = fixtureEvent()
    const state = createInitialState(1)
    applyEffect(state, event, { type: 'strain', who: 'lead', size: 'small' })
    applyEffect(state, event, { type: 'stress', size: 'small' })
    expect(state.teammates.steve.strain).toBe(40)
    expect(state.stress).toBe(50)
  })

  test('overtime adds teammate strain and player stress', () => {
    const event = fixtureEvent()
    const state = createInitialState(1)
    applyEffect(state, event, { type: 'strain', who: 'lead', size: 'medium' })
    applyEffect(state, event, { type: 'stress', size: 'medium' })
    expect(state.teammates.steve.strain).toBe(45)
    expect(state.stress).toBe(55)
  })

  test('public blame adds teammate strain', () => {
    const event = fixtureEvent()
    const state = createInitialState(1)
    applyEffect(state, event, { type: 'strain', who: 'lead', size: 'severe' })
    expect(state.teammates.steve.strain).toBe(55)
  })

  test('accepting a recommendation reduces strain', () => {
    const event = eventSchema.parse({
      ...fixtureEvent(),
      choices: [{
        id: 'recommended',
        label: 'Accept',
        tradeoff: 'Follow the advice.',
        result: 'You follow the recommendation.',
        cause: 'You accepted the recommendation.',
        recommendedBy: 'lead',
        effects: [{ type: 'stress', size: 'small' }],
      }],
    })
    const state = createInitialState(1)
    applyChoice(state, event, event.choices[0])
    expect(state.teammates.steve.strain).toBe(30)
  })

  test('escalation and trained junior apply the documented strain', () => {
    const event = fixtureEvent()
    const state = createInitialState(1)
    applyEffect(state, event, { type: 'strain', who: 'lead', size: 'small' })
    applyEffect(state, event, { type: 'stress', size: 'medium' })
    applyEffect(state, event, { type: 'skill', who: 'junior', amount: 1 })
    applyEffect(state, event, { type: 'strain', who: 'lead', size: '-small' })
    expect(state.teammates.steve.strain).toBe(35)
    expect(state.stress).toBe(55)
    expect(state.teammates.tomas.skill.response).toBe(3)
  })

  test('quiet month removes strain and player stress', () => {
    const state = createInitialState(1)
    applyQuietMonth(state)
    expect(state.stress).toBe(40)
    expect(state.teammates.steve.strain).toBe(30)
    expect(state.teammates.nadia.strain).toBe(15)
    expect(state.teammates.tomas.strain).toBe(15)
  })

  test('busy teammate and player do not receive quiet-month relief', () => {
    const state = createInitialState(1)
    state.busy.player = true
    state.busy.teammates.steve = true
    applyQuietMonth(state)
    expect(state.stress).toBe(45)
    expect(state.teammates.steve.strain).toBe(35)
  })

  test('conversation changes chosen and neglected teammates', () => {
    const state = createInitialState(1)
    applyConversation(state, 'nadia')
    expect(state.teammates.nadia.strain).toBe(15)
    expect(state.teammates.nadia.trust).toBe(60)
    expect(state.teammates.steve.trust).toBe(37)
    expect(state.teammates.tomas.trust).toBe(47)
  })
})

describe('saves', () => {
  test('save round trip preserves state', () => {
    const state = createInitialState(99, '1.0.0')
    state.budget = 7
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
