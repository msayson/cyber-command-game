import { expect, test } from 'vitest'
import { contentVersion, events } from '../../src/content'
import {
  applyChoice, castEvent, choiceText, createInitialState, matchesCondition, renderText, type GameState,
} from '../../src/sim'

const event = events.find((item) => item.id === 'budget-cut')!
const cut = event.choices.find((item) => item.id === 'cut-outreach')!

function state(gone: boolean): GameState {
  const made = createInitialState(1, contentVersion)
  made.month = 3
  if (gone) {
    made.teammates.nadia.left = true
    made.facts['nadia.quit'] = true
  }
  return made
}

test('with the partner lead gone, the calls are yours', () => {
  const now = state(true)
  const cast = castEvent(now, event)
  const text = renderText(event.variants?.find((item) => matchesCondition(now, cast, item.if))?.text ?? event.text, cast)
  const shown = choiceText(now, cut, cast)
  expect(text).toContain('Nadia had spent weeks arranging before leaving')
  expect(shown.tradeoff).toContain('You make the calls')
  expect(shown.result).toMatch(/^You cancel/)
  expect(shown.result).not.toContain('Nadia')
  const before = now.stress
  applyChoice(now, event, cut)
  expect(now.stress).toBeGreaterThan(before)
})

test('with the partner lead here, nothing changes', () => {
  const now = state(false)
  expect(choiceText(now, cut, castEvent(now, event)).result).toMatch(/^Nadia cancels/)
  applyChoice(now, event, cut)
  expect(now.stress).toBe(state(false).stress)
})
