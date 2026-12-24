import { describe, expect, test } from 'vitest'
import type { TeammateId } from '../../src/content/team'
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

describe('after a choice', () => {
  test('a conversation leaves one teammate proud and tells what changed for each', () => {
    const talk = at('talk-junior-month-2', (s) => { s.state.month = 2 })
    const shown = reactions(choose(talk, firstChoice(talk)))!
    const junior = shown.find((item) => item.id === 'tomas')!
    expect(junior.mood).toBe('proud')
    expect(junior.text).toContain('Trusts you more')
    const other = shown.find((item) => item.id === 'nadia')!
    expect(other.mood).toBe('worried')
    expect(other.text).toContain('Trusts you a little less')
  })

  test('a fall in trust of 10 or more is anger', () => {
    // Naming the lead costs far more trust than 10.
    const after = choose(at('press-asks', (s) => { s.state.month = 3 }), 'name-lead')
    const lead = reactions(after)!.find((item) => item.id === 'steve')!
    expect(lead.mood).toBe('angry')
    expect(lead.text).toContain('Trusts you much less')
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
        expect(item.text).not.toBe('')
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
        expect(item.text).toEqual(session.state.teammates[item.id].left ? 'Has left' : expect.stringMatching(/^Trust in you: .+\. Strain: .+\.$/))
      }
    })
  }
  expect([...kinds].sort()).toEqual(['month-end', 'review'])
})
