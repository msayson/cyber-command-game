import { describe, expect, test } from 'vitest'
import { contentVersion, events } from '../../src/content'
import { applyChoice, castEvent, choiceText, createInitialState, type GameState } from '../../src/sim'
import { choose, newSession, scene, type Session } from '../../src/ui/session'

type Person = 'steve' | 'nadia' | 'tomas'
const event = events.find((item) => item.id === 'gateway-flaw')!
const option = (id: string) => event.choices.find((item) => item.id === id)!

function without(...gone: Person[]): GameState {
  const state = createInitialState(1, contentVersion)
  state.month = 4
  for (const id of gone) {
    Object.assign(state.teammates[id], { left: true, startLeft: true })
    state.facts[`${id}.quit`] = true
  }
  return state
}

const view = (state: GameState): Session => ({ ...newSession(1), state: {
  ...state,
  // Everything else is already behind the player, so this event is next.
  causes: events.filter((item) => item.id !== event.id && !item.handler)
    .map((item) => ({ month: 4, eventId: item.id, choiceId: '', cause: '', cast: {}, score: 0 })),
}, view: { kind: 'decide', conversationId: null } })

const words = (state: GameState) => {
  const shown = scene(view(state))!
  return shown.type === 'event'
    ? [shown.title, ...shown.paragraphs, ...shown.choices.flatMap((item) => [item.label, item.tradeoff])].join(' ')
    : ''
}
const results = (state: GameState) => event.choices
  .map((item) => choiceText(state, item, castEvent(state, event)).result).join(' ')

/** Each choice, by the one sector it covers when the team is short. */
const cover = { hospitals: 'leave-agencies', schools: 'leave-hospitals', agencies: 'leave-schools' } as const
type Sector = keyof typeof cover
const sectors = Object.keys(cover) as Sector[]
/** Hospitals come back first, then schools. */
const followUp: Record<Sector, Sector> = { hospitals: 'schools', schools: 'hospitals', agencies: 'hospitals' }

test('with the team whole it is three doors, two people', () => {
  expect(words(without())).toContain('Three doors, two people')
})

describe.each([
  ['the partner lead gone', ['nadia'], 'one person', 'Tomas'],
  ['the junior gone', ['tomas'], 'one person', 'Nadia'],
  ['both gone', ['nadia', 'tomas'], 'nobody to send', null],
] as [string, Person[], string, string | null][])('with %s', (_, gone, heading, goes) => {
  test.each([[[]], [['steve']]] as Person[][][])('the scene names nobody who left as able to act (%s)', (lead) => {
    const state = without(...gone, ...lead)
    const all = `${words(state)} ${results(state)}`
    expect(words(state)).toContain(`Three doors, ${heading}`)
    for (const [id, name] of [['nadia', 'Nadia'], ['tomas', 'Tomas'], ['steve', 'Steve']]) {
      if (![...gone, ...lead].includes(id as Person)) continue
      // Saying they have gone is fine.
      expect(all.replace(new RegExp(`${name} (would have|has gone|is gone)|Nadia and Tomas have gone`, 'g'), '')
        .replace(/Tomas would have [^.]*\./g, '')).not.toContain(name)
    }
    for (const sector of sectors) {
      const label = choiceText(state, option(cover[sector]), castEvent(state, event)).label
      expect(label.toLowerCase()).toContain(sector)
      expect(label.startsWith(goes ? `Send ${goes}` : 'Ring ')).toBe(true)
    }
  })

  test.each(sectors)('covering %s weakens the other two and brings back one', (sector) => {
    const state = without(...gone)
    // Room to fall: a sector already at the bottom can't show it.
    for (const id of sectors) state.sectors[id].level = 2
    const before = structuredClone(state)
    applyChoice(state, event, option(cover[sector]))
    for (const other of sectors) {
      expect(state.sectors[other].level - before.sectors[other].level, other).toBe(other === sector ? 0 : -1)
    }
    expect(sectors.filter((id) => state.facts[`${id}_left_open`])).toEqual([followUp[sector]])
    expect(before.publicTrust - state.publicTrust).toBeGreaterThanOrEqual(10)
    expect(state.stress - before.stress).toBeGreaterThanOrEqual(10)
  })
})

test('the result is headed as the scene was', () => {
  const session = choose(view(without('nadia')), 'leave-hospitals')
  expect(session.view.kind === 'result' && session.view.title).toBe('Three doors, one person')
})
