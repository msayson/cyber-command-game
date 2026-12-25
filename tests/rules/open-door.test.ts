import { describe, expect, test } from 'vitest'
import { contentVersion, events } from '../../src/content'
import { applyChoice, castEvent, choiceText, createInitialState, matchesCondition, renderText, type GameState } from '../../src/sim'

type Person = 'steve' | 'nadia' | 'tomas'

function without(...gone: Person[]): GameState {
  const state = createInitialState(1, contentVersion)
  state.month = 5
  for (const id of gone) {
    Object.assign(state.teammates[id], { left: true, startLeft: true })
    state.facts[`${id}.quit`] = true
  }
  return state
}

describe.each(['hospitals', 'schools', 'agencies'])('the open door at %s', (sector) => {
  const event = events.find((item) => item.id === `open-door-${sector}`)!
  const option = (id: string) => event.choices.find((item) => item.id === id)!
  const words = (state: GameState) => {
    const cast = castEvent(state, event)
    const text = event.variants?.find((item) => matchesCondition(state, cast, item.if))?.text ?? event.text
    return [renderText(text, cast), ...event.choices.flatMap((item) => {
      const shown = choiceText(state, item, cast)
      return [shown.label, shown.tradeoff, shown.result, shown.cause]
    })].join(' ')
  }
  const after = (id: string, state: GameState) => applyChoice(state, event, option(id))

  test.each([
    [['nadia'], /Nadia/],
    [['tomas'], /Tomas/],
    [['nadia', 'tomas'], /Nadia|Tomas/],
  ] as [Person[], RegExp][])('without %s, nothing puts them to work', (gone, names) => {
    for (const lead of [[], ['steve']] as Person[][]) {
      // Saying they have gone is fine.
      const said = words(without(...gone, ...lead)).replace(/with (Nadia|Tomas)( and Tomas)? gone/gi, '')
      expect(said).not.toMatch(names)
      if (lead.length) expect(said).not.toMatch(/Steve/)
    }
  })

  test.each([['nadia', 'tomas'], ['tomas', 'nadia']] as [Person, Person][])('without %s, %s takes longer and pays more', (gone, left) => {
    const shown = choiceText(without(gone), option('team-nights'), castEvent(without(gone), event))
    expect(shown.label).toContain('alone for seven nights')
    const full = after('team-nights', without()).teammates[left].strain
    expect(after('team-nights', without(gone)).teammates[left].strain).toBeGreaterThan(full)
  })

  test('without either, the public sees a poor job and why', () => {
    const state = without('nadia', 'tomas')
    const before = state.publicTrust
    const shown = choiceText(state, option('team-nights'), castEvent(state, event))
    expect(shown.result).toMatch(/quit/)
    expect(after('team-nights', state).publicTrust).toBeLessThan(before)
  })

  test('without the partner lead, the calls are yours and weigh on you', () => {
    const state = without('nadia')
    expect(choiceText(state, option('shut-down'), castEvent(state, event)).tradeoff)
      .toContain('and you make the calls with Nadia gone')
    const stress = state.stress
    expect(after('shut-down', state).stress).toBeGreaterThan(stress)
    expect(after('shut-down', without()).stress).toBe(without().stress)
  })
})
