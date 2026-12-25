import { describe, expect, test } from 'vitest'
import { contentVersion, events } from '../../src/content'
import { words } from '../../src/content/ui'
import {
  advanceMonth, applyChoice, balance, createInitialState, nextEvent, playSixMonths, type GameState,
} from '../../src/sim'
import { choose, newSession, proceed, scene, type Session } from '../../src/ui/session'

const byId = (id: string) => events.find((event) => event.id === id)!

const settle = (state: GameState, stress: number) => {
  state.stress = stress
  // A month without quiet-month relief, so stress is what the test says.
  state.busy.player = true
  advanceMonth(state)
}

const shown = (session: Session) => {
  const current = scene(session)!
  return [current.title, ...current.paragraphs].join('\n')
}

describe('at your limit', () => {
  test('is the top stress word on screen', () => {
    expect(balance.stress.limitAt).toBe(balance.display.stress.at(-1))
    expect(words.stress.at(-1)).toBe('At your limit')
  })

  test('two month ends in a row end the game', () => {
    const state = createInitialState(1, contentVersion)
    settle(state, 70)
    expect(state.ended).toBe(false)
    settle(state, 70)
    expect(state.ending).toBe('burnout')
    expect(state.month).toBe(2)
  })

  test('a month below the limit starts the count again', () => {
    const state = createInitialState(1, contentVersion)
    for (const stress of [70, 69, 70]) settle(state, stress)
    expect(state.ended).toBe(false)
  })

  test('month 6 counts: the resignation comes instead of the verdict', () => {
    const state = createInitialState(1, contentVersion)
    state.month = 5
    settle(state, 80)
    state.stress = 80
    state.causes = events.filter((event) => event.id !== 'probation-review' && !event.handler)
      .map((event) => ({ month: 6, eventId: event.id, choiceId: '', cause: '', cast: {}, score: 0 }))
    playSixMonths(state, events, {})
    expect(state.ending).toBe('burnout')
  })

  test('the screen says game over, why, and leaves a memo', () => {
    let session = newSession(1)
    Object.assign(session.state, { month: 3, stress: 90, limitMonths: 1 })
    session.state.busy.player = true
    session.state.causes = events.filter((event) => !event.handler)
      .map((event) => ({ month: 3, eventId: event.id, choiceId: '', cause: '', cast: {}, score: 0 }))
    session = proceed({ ...session, view: { kind: 'result', title: '', choice: '', result: '', reactions: [] } })
    expect(session.view.kind).toBe('review')
    const text = shown(session)
    expect(text).toMatch(/^Game over/)
    expect(text).toMatch(/apologize to the board/)
    expect(text).toMatch(/workload/)
    expect(text).toContain('Memo to the next CISO')
    expect(text).toContain('Fund a deputy')
  })
})

describe('the whole team gone', () => {
  const lastOneLeaving = () => {
    const state = createInitialState(1, contentVersion)
    state.month = 4
    state.closing = true
    for (const id of ['nadia', 'tomas'] as const) state.teammates[id].left = true
    state.facts['steve.resigning'] = true
    return state
  }

  test('ends the game at once', () => {
    const state = lastOneLeaving()
    applyChoice(state, byId('resignation'), byId('resignation').choices.find((item) => item.id === 'conciliatory')!)
    expect(state.ending).toBe('teamGone')
    expect(nextEvent(state, events)).toBeUndefined()
    playSixMonths(state, events, {})
    expect(state.month).toBe(4)
  })

  test('goes straight to the game over screen', () => {
    const session = choose({ ...newSession(1), state: lastOneLeaving(), view: { kind: 'decide', conversationId: null } }, 'conciliatory')
    expect(session.view.kind).toBe('review')
    expect(shown(session)).toMatch(/^Game over/)
    expect(shown(session)).toMatch(/nobody left/i)
  })

  test('one teammate staying keeps the game going', () => {
    const state = lastOneLeaving()
    state.teammates.tomas.left = false
    applyChoice(state, byId('resignation'), byId('resignation').choices.find((item) => item.id === 'conciliatory')!)
    expect(state.ended).toBe(false)
  })
})

test.each([
  [['nadia'], 'Nadia has left. Find out why before you hire anyone.'],
  [['nadia', 'tomas'], 'I lost good people. Find out why they left before you hire replacements.'],
] as [('nadia' | 'tomas')[], string][])('the memo sums up who left: %s', (gone, line) => {
  const session = newSession(1)
  Object.assign(session.state, { ended: true, ending: 'burnout' })
  for (const id of gone) session.state.teammates[id].left = true
  const text = shown({ ...session, view: { kind: 'review' } })
  expect(text).toContain(line)
  expect(text.match(/Find out why/g)).toHaveLength(1)
})
