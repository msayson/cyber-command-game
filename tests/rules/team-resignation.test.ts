import { describe, expect, test } from 'vitest'
import { contentVersion, events } from '../../src/content'
import {
  advanceMonth, applyChoice, availableChoiceIds, closeMonth, createInitialState, nextEvent, type GameState,
} from '../../src/sim'

const byId = (id: string) => events.find((event) => event.id === id)!
const people = [['nadia', 'partner-resignation'], ['tomas', 'junior-resignation']] as const

const answer = (state: GameState, eventId: string, choiceId: string) =>
  applyChoice(state, byId(eventId), byId(eventId).choices.find((item) => item.id === choiceId)!)

/** A month end at which the teammate has had enough. */
function atBreak(id: 'nadia' | 'tomas', trust: number): GameState {
  const state = createInitialState(1, contentVersion)
  state.month = 3
  state.budget = 10
  Object.assign(state.teammates[id], { trust, strain: 90, nearBreakingMonths: 1 })
  state.busy.teammates[id] = true
  closeMonth(state)
  return state
}

describe.each(people)('%s resigning', (id, eventId) => {
  test('says so in a scene before going', () => {
    const state = atBreak(id, 50)
    expect(state.teammates[id].left).toBe(false)
    expect(nextEvent(state, events)?.id).toBe(eventId)
    expect(availableChoiceIds(state, byId(eventId))).toEqual(['compromise', 'aggressive', 'conciliatory'])
  })

  test.each(['aggressive', 'conciliatory'])('%s lets them go', (choiceId) => {
    const state = atBreak(id, 50)
    answer(state, eventId, choiceId)
    expect(state.teammates[id].left).toBe(true)
    expect(state.facts[`${id}.quit`]).toBe(true)
    expect(nextEvent(state, events)).toBeUndefined()
  })

  test('a deal keeps someone who still trusts you, and they do not resign again', () => {
    const state = atBreak(id, 40)
    answer(state, eventId, 'compromise')
    expect(state.teammates[id].left).toBe(false)
    expect(state.budget).toBe(8)
    advanceMonth(state)
    Object.assign(state.teammates[id], { strain: 90 })
    closeMonth(state)
    expect(state.teammates[id].left).toBe(false)
    expect(nextEvent(state, events)).toBeUndefined()
  })

  test('a deal comes too late below trust 40', () => {
    const state = atBreak(id, 39)
    answer(state, eventId, 'compromise')
    expect(state.teammates[id].left).toBe(true)
    expect(state.budget).toBe(10)
  })
})

test('anyone the lead’s departure drives out gets their own scene', () => {
  const state = createInitialState(1, contentVersion)
  state.month = 3
  state.facts['steve.resigning'] = true
  state.teammates.tomas.trust = 15
  closeMonth(state)
  answer(state, 'resignation', 'conciliatory')
  expect(state.teammates.steve.left).toBe(true)
  expect(state.teammates.tomas.left).toBe(false)
  expect(nextEvent(state, events)?.id).toBe('junior-resignation')
})
