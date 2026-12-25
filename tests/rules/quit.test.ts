import { describe, expect, test } from 'vitest'
import { contentVersion, events } from '../../src/content'
import { monthEnd } from '../../src/content/ui'
import { advanceMonth, castEvent, createInitialState, matchesCondition, type GameState } from '../../src/sim'
import { choose, newSession, proceed, scene } from '../../src/ui/session'

/** Runs month ends with a teammate held at the given numbers. */
function months(count: number, id: 'steve' | 'nadia' | 'tomas', trust: number, strain: number, state = createInitialState(1, contentVersion)) {
  state.busy.teammates[id] = true
  for (let i = 0; i < count; i += 1) {
    Object.assign(state.teammates[id], { trust, strain })
    state.busy.teammates[id] = true
    advanceMonth(state)
  }
  return state
}

describe('quitting', () => {
  test.each([
    ['near breaking for one month', 1, 50, 60, false],
    ['near breaking for two months', 2, 50, 60, true],
    ['worn but trusting for two months', 2, 50, 59, false],
    ['broken trust and worn for two months', 2, 20, 45, true],
    ['broken trust and worn for one month', 1, 20, 45, false],
    ['broken trust but only stretched', 3, 20, 44, false],
    ['wary and worn', 3, 21, 45, false],
  ])('%s', (_, count, trust, strain, gone) => {
    for (const id of ['nadia', 'tomas'] as const) {
      const state = months(count, id, trust, strain)
      // They resign; the scene decides whether they go.
      expect(Boolean(state.facts[`${id}.resigning`])).toBe(gone)
    }
  })

  test('the months have to be in a row', () => {
    const state = months(1, 'nadia', 50, 60)
    months(1, 'nadia', 50, 30, state)
    months(1, 'nadia', 50, 60, state)
    expect(state.teammates.nadia.left).toBe(false)
  })

  test('the incident lead leaves only by resigning', () => {
    expect(months(4, 'steve', 10, 90).teammates.steve.left).toBe(false)
  })

  test('the month end says who quit', () => {
    let session = newSession(1)
    Object.assign(session.state.teammates.tomas, { strain: 90, nearBreakingMonths: 1 })
    session.state.busy.teammates.tomas = true
    session.state.causes = events.filter((event) => event.id.startsWith('talk-') || (event.kind === 'story' && !event.handler))
      .map((event) => ({ month: 1, eventId: event.id, choiceId: '', cause: '', cast: {}, score: 0 }))
    session = proceed({ ...session, view: { kind: 'result', title: '', choice: '', result: '', reactions: [] } })
    session = proceed(choose(session, 'conciliatory'))
    expect(session.view.kind).toBe('month-end')
    expect(scene(session)!.paragraphs).toContain(monthEnd.quit.replace('{name}', 'Tomas'))
  })
})

describe('month 6 without them', () => {
  const gone = (...ids: ('nadia' | 'tomas')[]) => {
    const state = createInitialState(1, contentVersion)
    state.month = 6
    state.facts['steve.resigning'] = true
    for (const id of ids) {
      state.teammates[id].left = true
      state.facts[`${id}.quit`] = true
    }
    return state
  }

  test('nothing asks about someone who has gone', () => {
    const state: GameState = gone('tomas')
    expect(matchesCondition(state, { junior: 'tomas' }, { people: [{ who: 'junior', stat: 'trust', above: 0 }] })).toBe(false)
  })

  test.each(['resignation', 'resignation-after-investigation'])('%s does not put them in the room', (eventId) => {
    for (const ids of [['nadia'], ['tomas'], ['nadia', 'tomas']] as ('nadia' | 'tomas')[][]) {
      const state = gone(...ids)
      const event = events.find((item) => item.id === eventId)!
      const cast = castEvent(state, event)
      const names = ids.map((id) => (id === 'nadia' ? /\{partner\}/ : /\{junior\}/))
      const text = event.variants?.find((item) => matchesCondition(state, cast, item.if))?.text ?? event.text
      const shown = [text, ...event.choices.flatMap((choice) => {
        const variant = choice.variants?.find((item) => matchesCondition(state, cast, item.if))
        return [variant?.tradeoff ?? choice.tradeoff, variant?.result ?? choice.result]
      })].join(' ')
      for (const name of names) expect(shown).not.toMatch(name)
    }
  })
})
