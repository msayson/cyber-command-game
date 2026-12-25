import { describe, expect, test } from 'vitest'
import { contentVersion, events } from '../../src/content'
import {
  applyChoice, availableChoiceIds, castEvent, choiceText, createInitialState, matchesCondition, renderText, type GameState,
} from '../../src/sim'

type Person = 'steve' | 'nadia' | 'tomas'
const byId = (id: string) => events.find((item) => item.id === id)!

function without(...gone: Person[]): GameState {
  const state = createInitialState(1, contentVersion)
  state.month = 4
  state.budget = 10
  state.facts.briefing_complete = true
  for (const id of gone) {
    state.teammates[id].left = true
    state.facts[`${id}.quit`] = true
  }
  return state
}

/** The scene and everything on offer, as the player would read it. */
function words(state: GameState, eventId: string): string {
  const event = byId(eventId)
  const cast = castEvent(state, event)
  const text = event.variants?.find((item) => matchesCondition(state, cast, item.if))?.text ?? event.text
  return [renderText(text, cast), ...availableChoiceIds(state, event).flatMap((id) => {
    const shown = choiceText(state, event.choices.find((item) => item.id === id)!, cast)
    return [shown.label, shown.tradeoff, shown.result, shown.cause]
  })].join(' ')
}

describe.each(['benefits-breach', 'vendor-offer', 'good-press'])('%s', (eventId) => {
  test.each([[['nadia']], [['tomas']], [['nadia', 'tomas']], [['steve', 'tomas']]] as Person[][][])(
    'without %s, nobody who left does anything', (gone) => {
      const names = { steve: 'Steve', nadia: 'Nadia', tomas: 'Tomas' }
      // Saying they have gone is fine.
      const said = words(without(...gone), eventId).replace(/(Nadia|Tomas|Nadia and Tomas), who (has|have) left/g, '')
      for (const id of gone) expect(said).not.toContain(names[id])
    })
})

describe('the breach without the junior', () => {
  const event = byId('benefits-breach')

  test.each([[['tomas']], [['tomas', 'steve']]] as Person[][][])('still offers two ways through (%s)', (gone) => {
    expect(availableChoiceIds(without(...gone), event)).toEqual(['lead-leads', 'junior-leads'])
  })

  test('leaving it to the agency costs public trust and credits nobody who left', () => {
    const state = without('tomas')
    const before = state.publicTrust
    applyChoice(state, event, event.choices.find((item) => item.id === 'junior-leads')!)
    expect(state.publicTrust).toBeLessThan(before)
    expect(state.facts['tomas.led_breach']).toBeUndefined()
  })
})
