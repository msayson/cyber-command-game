import { describe, expect, test } from 'vitest'
import type { TeammateId } from '../../src/content/team'
import { events } from '../../src/content'
import { monthEnd } from '../../src/content/ui'
import { seededRandom } from '../../src/sim'
import { moods } from '../../src/ui/portraits'
import { choose, load, newSession, pick, proceed, scene, store, type Session } from '../../src/ui/session'

/** A session stopped at one event, after `setup`. */
function at(eventId: string, setup: (session: Session) => void = () => {}): Session {
  const session = newSession(1)
  setup(session)
  return { ...session, view: { kind: 'decide', conversationId: eventId } }
}

const reactions = (session: Session) => scene(session)!.reactions
const moved = (item: NonNullable<ReturnType<typeof reactions>>[number]) =>
  Object.fromEntries((item.readings ?? []).map((reading) => [reading.label, reading.change]))

describe('after a choice', () => {
  test('a conversation leaves one teammate proud and tells what changed for each', () => {
    const talk = at('talk-junior-month-2', (s) => { s.state.month = 2 })
    const shown = reactions(choose(talk, firstChoice(talk)))!
    const junior = shown.find((item) => item.id === 'tomas')!
    expect(junior.mood).toBe('proud')
    expect(moved(junior).Trust).toBe(1)
    const other = shown.find((item) => item.id === 'nadia')!
    expect(other.mood).toBe('worried')
    expect(moved(other).Trust).toBe(-1)
  })

  test('a fall in trust of 10 or more is anger', () => {
    // Naming the lead costs far more trust than 10.
    const after = choose(at('press-asks', (s) => { s.state.month = 3 }), 'name-lead')
    const lead = reactions(after)!.find((item) => item.id === 'steve')!
    expect(lead.mood).toBe('angry')
    // Two arrows for a sharp fall.
    expect(moved(lead).Trust).toBe(-2)
  })

  test('only teammates who were affected are shown, and they stay after a refresh', () => {
    const offer = at('vendor-offer', (s) => { s.state.month = 2 })
    const after = choose(offer, firstChoice(offer))
    expect(reactions(load(store(after)))).toEqual(reactions(after))
    expect(scene(after)!.cast).toEqual(reactions(after)?.map((item) => item.id) ?? [])
  })
})

function firstChoice(session: Session): string {
  const shown = scene(session)!
  return shown.type === 'event' ? shown.choices.find((choice) => !choice.disabled)!.id : ''
}

/** Plays a whole game through the screens with random picks, handing each screen to `see`. */
function play(seed: number, see: (session: Session) => void) {
  let session = newSession(seed)
  const random = seededRandom(seed)
  const any = <T,>(items: T[]) => items[Math.floor(random() * items.length)]
  for (let step = 0; step < 200; step += 1) {
    see(session)
    const shown = scene(session)!
    if (shown.type === 'event') session = choose(session, any(shown.choices.filter((choice) => !choice.disabled)).id)
    else if (shown.type === 'conversations') session = pick(session, any(shown.options).id)
    else if (shown.button) session = proceed(session)
    else return
  }
}

test('all six moods appear in play, always with words', () => {
  const seen = new Set<string>()
  for (let seed = 0; seed < 100; seed += 1) {
    play(seed, (session) => {
      for (const item of reactions(session) ?? []) {
        seen.add(item.mood)
        expect(item.text !== '' || (item.readings ?? []).length > 0).toBe(true)
      }
    })
  }
  expect([...seen].sort()).toEqual([...moods].sort())
})

test('month end and the final review show how every teammate ended up', () => {
  const kinds = new Set<string>()
  for (let seed = 0; seed < 20; seed += 1) {
    play(seed, (session) => {
      if (session.view.kind !== 'month-end' && session.view.kind !== 'review') return
      kinds.add(session.view.kind)
      const shown = reactions(session)!
      expect(shown.map((item) => item.id)).toEqual(['steve', 'nadia', 'tomas'] satisfies TeammateId[])
      for (const item of shown) {
        const { left } = session.state.teammates[item.id]
        if (left) expect(item.text).toBe('Has left')
        else if (session.view.kind === 'review') expect(item.text).toMatch(/^Trust in you: .+\. Energy: .+\.$/)
        else {
          expect(item.readings!.map((reading) => reading.label)).toEqual(['Trust', 'Energy'])
          // The arrows carry the levels, so no caption repeats them.
          expect(item.text).toBe('')
        }
      }
    })
  }
  expect([...kinds].sort()).toEqual(['month-end', 'review'])
})

/** Ends month 2 after `change`, starting from a quiet, settled month. */
function monthEndAfter(change: (session: Session) => void): Session {
  const session = newSession(1)
  session.state.month = 2
  session.state.causes = events.filter((event) => event.kind !== 'pool')
    .map((event) => ({ month: 2, eventId: event.id, choiceId: '', cause: '', cast: {}, score: 0 }))
  session.monthStart.teammates = Object.fromEntries(Object.entries(session.state.teammates)
    .map(([id, mate]) => [id, { trust: mate.trust, strain: mate.strain, response: mate.skill.response }]))
  change(session)
  return proceed({ ...session, view: { kind: 'result', title: '', choice: '', result: '', reactions: [] } })
}

test('month end marks what moved with arrows instead of sentences', () => {
  const after = monthEndAfter((session) => {
    session.state.teammates.nadia.trust += 3
    session.state.teammates.tomas.trust -= 3
    session.state.teammates.tomas.strain += 40
    session.state.busy.teammates.tomas = true
    session.state.busy.teammates.nadia = true
  })
  const changes = (id: TeammateId) => reactions(load(store(after)))!.find((item) => item.id === id)!.readings!.map((item) => item.change)
  expect(changes('nadia')).toEqual([1, 0])
  expect(changes('tomas')).toEqual([-1, -1])
  expect(scene(after)!.paragraphs.join(' ')).not.toMatch(/Nadia|Tomas|Steve/)
})

test('a month is only quiet if nothing moved, for the team either', () => {
  const lines = (change: (session: Session) => void) => scene(monthEndAfter(change))!.paragraphs
  // Steve's monthly strain always moves unless a quiet month cancels it.
  const still = (session: Session) => { session.monthStart.publicTrust = session.state.publicTrust }
  expect(lines((session) => { still(session); session.state.teammates.nadia.trust += 3 })).not.toContain(monthEnd.quiet)
})

test('someone who had already left shows no changes after a choice', () => {
  const event = at('talk-junior-month-2', (s) => {
    s.state.month = 2
    s.state.teammates.nadia.left = true
  })
  const after = choose(event, firstChoice(event))
  expect(reactions(after)!.map((item) => item.id)).not.toContain('nadia')

  // The resignation's effects reach the whole team, including anyone already gone.
  const scene11 = at('resignation', (s) => {
    s.state.month = 4
    s.state.facts['steve.resigning'] = true
    s.state.teammates.nadia.left = true
  })
  expect(reactions(choose(scene11, 'aggressive'))!.map((item) => item.id)).not.toContain('nadia')
})
