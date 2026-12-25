import { describe, expect, test } from 'vitest'
import { contentVersion, events } from '../../src/content'
import {
  advanceMonth, applyChoice, availableChoiceIds, closeMonth, createInitialState, nextEvent, type GameState,
} from '../../src/sim'
import { choose, newSession, proceed, scene, type Session } from '../../src/ui/session'

const byId = (id: string) => events.find((event) => event.id === id)!

/** Closes `count` months in a row with the lead held at the given numbers. */
function months(count: number, trust: number, strain: number, state = createInitialState(1, contentVersion)) {
  for (let i = 0; i < count; i += 1) {
    if (state.closing) advanceMonth(state)
    Object.assign(state.teammates.steve, { trust, strain })
    state.busy.teammates.steve = true
    // A month without the monthly rise, so the numbers are what the test says.
    state.facts.deputy_funded = true
    state.month = Math.max(state.month, 3)
    closeMonth(state)
  }
  return state
}

describe('when the lead resigns', () => {
  test.each([
    ['near breaking for two month ends', 2, 50, 60, false],
    ['near breaking for three month ends', 3, 50, 60, true],
    ['worn out but trusting', 3, 50, 59, false],
    ['broken trust and worn out', 1, 20, 45, true],
    ['broken trust and only tired', 3, 20, 44, false],
    ['wary and worn out', 3, 21, 45, false],
  ])('%s', (_, count, trust, strain, resigns) => {
    const state = months(count, trust, strain)
    expect(Boolean(state.facts['steve.resigning'])).toBe(resigns)
    expect(nextEvent(state, events)?.id).toBe(resigns ? 'resignation' : undefined)
  })

  test('the three month ends have to be in a row', () => {
    const state = months(2, 50, 60)
    months(1, 50, 30, state)
    months(2, 50, 60, state)
    expect(state.facts['steve.resigning']).toBeUndefined()
  })

  test('the scene plays before the next month starts, and only once', () => {
    let session: Session = newSession(1)
    session.state.month = 3
    Object.assign(session.state.teammates.steve, { trust: 10, strain: 80 })
    session.state.busy.teammates.steve = true
    session.state.causes = events.filter((event) => event.handler !== 'resignation')
      .map((event) => ({ month: 3, eventId: event.id, choiceId: '', cause: '', cast: {}, score: 0 }))
    session = proceed({ ...session, view: { kind: 'result', title: '', choice: '', result: '', reactions: [] } })
    const shown = scene(session)!
    expect(shown.type === 'event' && shown.id).toBe('resignation')
    expect(session.state.month).toBe(3)

    session = proceed(choose(session, 'conciliatory'))
    expect(session.view.kind).toBe('month-end')
    expect(session.state.month).toBe(4)
    expect(session.state.teammates.steve.left).toBe(true)
    expect(session.state.facts['steve.quit']).toBe(true)
  })
})

describe('without the lead', () => {
  const gone = (month: number, ...also: 'tomas'[]) => {
    const state = createInitialState(1, contentVersion)
    state.month = month
    state.budget = 10
    for (const id of ['steve', ...also] as const) {
      state.teammates[id].left = true
      state.facts[`${id}.quit`] = true
    }
    return state
  }
  const gaps = ['gap-hit-hospitals', 'gap-hit-schools', 'gap-hit-deputy']

  test.each(gaps)('%s can be given to the junior, who pays for it in strain', (id) => {
    const state: GameState = gone(5)
    expect(availableChoiceIds(state, byId(id))).toContain('junior-takes')
    const before = state.teammates.tomas.strain
    applyChoice(state, byId(id), byId(id).choices.find((item) => item.id === 'junior-takes')!)
    expect(state.teammates.tomas.strain - before).toBeGreaterThanOrEqual(20)
  })

  test.each(gaps)('%s offers no junior with the lead still here, or the junior gone too', (id) => {
    const here = createInitialState(1, contentVersion)
    here.month = 5
    expect(availableChoiceIds(here, byId(id))).not.toContain('junior-takes')
    expect(availableChoiceIds(gone(5, 'tomas'), byId(id))).not.toContain('junior-takes')
  })

  test('the junior is offered only where the lead could have been given the work', () => {
    const handsLeadWork = events.filter((event) =>
      Array.isArray(event.when.month) && event.when.month[0] >= 4
      && event.choices.some((item) => item.label.startsWith('{lead} ')))
    // The breach already lets the junior lead; the gaps needed an option of their own.
    for (const event of handsLeadWork) {
      expect(event.choices.some((item) => /^junior-/.test(item.id)), event.id).toBe(true)
    }
    const offering = events.filter((event) => event.choices.some((item) => item.id === 'junior-takes'))
    expect(offering.map((event) => event.id).sort()).toEqual([...gaps].sort())
    for (const event of offering) expect(handsLeadWork).toContain(event)
  })

  test.each([...gaps, 'gap-hit-deputy'])('%s: taking it in-house still costs something', (id) => {
    const state = gone(5)
    const before = state.stress
    applyChoice(state, byId(id), byId(id).choices[0])
    expect(state.stress).toBeGreaterThan(before)
  })

  test('nothing after the departure puts the lead back to work', () => {
    const later = events.filter((event) =>
      event.handler !== 'resignation' && event.kind !== 'conversation'
      && Array.isArray(event.when.month) && event.when.month[0] >= 4 && !event.when.notFacts?.includes('lead.resigning'))
    for (const event of later) {
      const state = gone(event.when.month[0])
      const session = { ...newSession(1), state, view: { kind: 'decide' as const, conversationId: null } }
      session.state.causes = events.filter((item) => item.id !== event.id)
        .map((item) => ({ month: state.month, eventId: item.id, choiceId: '', cause: '', cast: {}, score: 0 }))
      for (const fact of event.when.facts ?? []) state.facts[fact] = true
      const shown = scene(session)!
      if (shown.type !== 'event') continue
      const words = [...shown.paragraphs, ...shown.choices.flatMap((item) => [item.label, item.tradeoff])].join(' ')
      // Naming them as gone is fine.
      expect(words.replace('Say it was Steve, who has left', '').replace('Steve is not here to reply', ''), event.id)
        .not.toContain('Steve')
    }
  })
})

test('funding two sectors leaves the lead as tired as before: it is more work for him', () => {
  const state = createInitialState(1, contentVersion)
  state.month = 2
  state.budget = 10
  const event = byId('fund-two-of-three')
  applyChoice(state, event, event.choices.find((item) => item.id === 'hospitals-schools')!)
  expect(state.teammates.steve.strain).toBe(35)
})

test('a deputy against the lead’s advice earns no trust: relief later, but not what was asked', () => {
  const state = createInitialState(1, contentVersion)
  state.month = 2
  state.budget = 10
  const event = byId('fund-two-of-three')
  applyChoice(state, event, event.choices.find((item) => item.id === 'schools-deputy')!)
  expect(state.teammates.steve.trust).toBe(40)
})
