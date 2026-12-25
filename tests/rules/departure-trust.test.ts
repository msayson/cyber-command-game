import { describe, expect, test } from 'vitest'
import { contentVersion, events } from '../../src/content'
import { advanceMonth, applyChoice, closeMonth, createInitialState, type GameState } from '../../src/sim'

const byId = (id: string) => events.find((event) => event.id === id)!

/** Month 3 begins settled; then the team's trust moves, and Tomas may be about to quit. */
function month(quitting: boolean, change: { steve?: number; nadia?: number }): GameState {
  const state = createInitialState(1, contentVersion)
  state.month = 3
  state.teammates.steve.trust += change.steve ?? 0
  state.teammates.nadia.trust += change.nadia ?? 0
  if (quitting) Object.assign(state.teammates.tomas, { strain: 90, nearBreakingMonths: 1 })
  state.busy.teammates.tomas = true
  return state
}

/** Finishes the month, saying goodbye to anyone who resigns. */
function finish(state: GameState): void {
  closeMonth(state)
  if (state.facts['tomas.resigning'] && !state.teammates.tomas.left) {
    const event = byId('junior-resignation')
    applyChoice(state, event, event.choices.find((item) => item.id === 'conciliatory')!)
  }
  advanceMonth(state)
}

describe('a month someone leaves', () => {
  const start = createInitialState(1).teammates

  test('takes back the trust the others gained', () => {
    const state = month(true, { steve: 10, nadia: 5 })
    finish(state)
    expect(state.teammates.tomas.left).toBe(true)
    expect(state.teammates.steve.trust).toBe(start.steve.trust)
    expect(state.teammates.nadia.trust).toBe(start.nadia.trust)
  })

  test('leaves a drop as it was', () => {
    const state = month(true, { steve: -5 })
    finish(state)
    expect(state.teammates.steve.trust).toBe(start.steve.trust - 5)
  })

  test('changes nothing when everyone stays', () => {
    const state = month(false, { steve: 10 })
    finish(state)
    expect(state.teammates.steve.trust).toBe(start.steve.trust + 10)
  })

  test('only counts for that month', () => {
    const state = month(true, {})
    finish(state)
    state.teammates.steve.trust += 10
    finish(state)
    expect(state.teammates.steve.trust).toBe(start.steve.trust + 10)
  })

  test('covers a resignation, the moment the lead goes', () => {
    const state = createInitialState(1, contentVersion)
    state.month = 3
    state.facts['steve.resigning'] = true
    state.facts['steve.investigated'] = true
    closeMonth(state)
    const event = byId('resignation-after-investigation')
    // Thanking the lead would normally raise the team's trust.
    applyChoice(state, event, event.choices.find((item) => item.id === 'conciliatory')!)
    expect(state.teammates.steve.left).toBe(true)
    expect(state.teammates.nadia.trust).toBe(start.nadia.trust)
    expect(state.teammates.tomas.trust).toBe(start.tomas.trust)
  })
})
