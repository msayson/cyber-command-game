import { describe, expect, test } from 'vitest'
import { events } from '../../src/content'
import type { GameEvent } from '../../src/content/schema'
import {
  advanceMonth,
  applyChoice,
  availableChoiceIds,
  castEvent,
  choiceOffers,
  choiceText,
  createInitialState,
  eventQualifies,
  finalReview,
  playSixMonths,
  seededRandom,
  sectorIds,
  teammateIds,
  type GameState,
} from '../../src/sim'

const byId = (id: string) => events.find((item) => item.id === id)!
const choiceOf = (item: GameEvent, id: string) => item.choices.find((option) => option.id === id)!

/** A middling state in the event's month, where nothing is clamped and everything is affordable. */
function middling(item: GameEvent, setup: (state: GameState) => void = () => {}): GameState {
  const state = createInitialState(1)
  state.month = item.when.month[0]
  state.budget = 10
  for (const id of sectorIds) state.sectors[id].level = 2
  for (const id of teammateIds) Object.assign(state.teammates[id], { trust: 50, strain: 50 })
  setup(state)
  return state
}

/** Everything the player might care about at month end. Higher is better. */
function outcome(item: GameEvent, choiceId: string, setup?: (state: GameState) => void): number[] {
  const state = middling(item, setup)
  applyChoice(state, item, choiceOf(item, choiceId))
  if (state.month < 6) advanceMonth(state)
  return [
    state.budget,
    state.publicTrust,
    -state.stress,
    ...sectorIds.flatMap((id) => [state.sectors[id].level, Number(state.sectors[id].revealed)]),
    ...teammateIds.flatMap((id) => {
      const { trust, strain, skill } = state.teammates[id]
      return [trust, -strain, skill.response, skill.outreach, skill.analysis]
    }),
  ]
}

const beats = (a: number[], b: number[]) => a.every((value, i) => value >= b[i]) && a.some((value, i) => value > b[i])

describe('no choice is worse in every way than another', () => {
  const setups: [string, (state: GameState) => void][] = [
    ['untrained junior', () => {}],
    ['trained junior', (state) => { state.teammates.tomas.skill.response = 3; state.facts['tomas.trained'] = true }],
    ['junior led the breach', (state) => { state.facts['tomas.led_breach'] = true }],
    ['lead gone', (state) => { Object.assign(state.teammates.steve, { left: true, startLeft: true }); state.facts['steve.quit'] = true }],
    ['junior gone', (state) => { Object.assign(state.teammates.tomas, { left: true, startLeft: true }); state.facts['tomas.quit'] = true }],
    ['partner gone', (state) => { Object.assign(state.teammates.nadia, { left: true, startLeft: true }); state.facts['nadia.quit'] = true }],
    ['partner and junior gone', (state) => { for (const id of ['nadia', 'tomas'] as const) { Object.assign(state.teammates[id], { left: true, startLeft: true }); state.facts[`${id}.quit`] = true } }],
  ]
  // The resignation is tested on its own: its choices differ in who leaves.
  const cases = events
    .filter((item) => item.handler === undefined)
    .flatMap((item) => setups.map(([name, setup]) => [item.id, name, setup] as const))

  test.each(cases)('%s, %s', (id, _, setup) => {
    const item = byId(id)
    // Only what the player could actually pick in this situation.
    const results = availableChoiceIds(middling(item, setup), item).map((id) => ({ id, values: outcome(item, id, setup) }))
    const worse = results.flatMap((loser) =>
      results.filter((winner) => beats(winner.values, loser.values)).map((winner) => `${winner.id} beats ${loser.id}`))
    expect(worse).toEqual([])
  })
})

describe('busy weekends', () => {
  test.each([['gap-hit-deputy', 'handle-in-house', 15], ['leave-cancelled', 'accept', 10]])(
    '%s/%s gives the player no quiet-month relief',
    (id, choiceId, stress) => {
      const item = byId(id)
      const state = middling(item)
      const before = state.stress
      applyChoice(state, item, choiceOf(item, choiceId))
      advanceMonth(state)
      expect(state.stress).toBe(before + stress)
    },
  )
})

describe('security that cannot rise is not for sale', () => {
  test('no vendor offer once agencies are at the top level', () => {
    const vendor = byId('vendor-offer')
    expect(eventQualifies(middling(vendor), vendor)).toBe(true)
    expect(eventQualifies(middling(vendor, (state) => { state.sectors.agencies.level = 3 }), vendor)).toBe(false)
  })

  test('no late program when every sector is at the top level', () => {
    const item = byId('weakest-sector-turns')
    const status = (state: GameState) => choiceOffers(state, item).find((offer) => offer.id === 'bargain')?.status
    expect(status(middling(item))).toBe('available')
    expect(status(middling(item, (state) => { for (const id of sectorIds) state.sectors[id].level = 3 }))).toBe('locked')
  })
})

describe('what a choice costs', () => {
  const resignation = byId('resignation')
  const offer = (id: string, setup: (state: GameState) => void) =>
    choiceOffers(middling(resignation, setup), resignation).find((item) => item.id === id)

  test('compromise shows its price, and too little budget is not the same as locked', () => {
    expect(offer('compromise', (state) => { state.budget = 2 })).toEqual({ id: 'compromise', cost: 2, status: 'available' })
    expect(offer('compromise', (state) => { state.budget = 1 })).toEqual({ id: 'compromise', cost: 2, status: 'unaffordable' })
  })

  test('investigate needs trust, never budget', () => {
    expect(offer('investigate', (state) => { state.teammates.steve.trust = 20; state.budget = 0 })?.status).toBe('locked')
    expect(offer('investigate', (state) => { state.budget = 0 })).toEqual({ id: 'investigate', cost: 0, status: 'available' })
  })
})

describe('the breach', () => {
  test('says so when an untrained junior struggles', () => {
    const item = byId('benefits-breach')
    const text = (response: number) => {
      const state = middling(item, (current) => { current.teammates.tomas.skill.response = response })
      return choiceText(state, choiceOf(item, 'junior-leads'), castEvent(state, item))
    }
    expect(text(2).result).toContain('Steve')
    expect(text(2).result).not.toBe(text(3).result)
    expect(text(2).cause).not.toBe(text(3).cause)
  })
})

describe('the final review', () => {
  test('ties keep the earlier choice first', () => {
    const state = createInitialState(1)
    const add = (eventId: string, score: number) =>
      state.causes.push({ month: 1, eventId, choiceId: 'go', cause: eventId, cast: {}, score })
    add('low', 5)
    add('first', 20)
    add('second', 20)
    add('top', 30)
    add('third', 20)
    expect(finalReview(state).causes.map((cause) => cause.eventId)).toEqual(['top', 'first', 'second'])
  })

  test('no single event is quoted in nearly every game', () => {
    const games = 500
    const quoted = new Map<string, number>()
    for (let seed = 0; seed < games; seed += 1) {
      const random = seededRandom(seed + 1)
      const pick = <T,>(items: T[]) => items[Math.floor(random() * items.length)]
      const state = createInitialState(seed)
      playSixMonths(state, events, { choose: (_, ids) => pick(ids), converse: (items) => pick(items).id })
      for (const { eventId } of finalReview(state).causes) quoted.set(eventId, (quoted.get(eventId) ?? 0) + 1)
    }
    for (const [eventId, count] of quoted) expect(count / games, eventId).toBeLessThan(0.75)
  })
})
