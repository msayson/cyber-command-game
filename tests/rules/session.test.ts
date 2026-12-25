import { describe, expect, test } from 'vitest'
import { contentVersion, events } from '../../src/content'
import { createInitialState, playSixMonths, seededRandom } from '../../src/sim'
import {
  choose, load, newSession, pick, proceed, scene, store, type Session,
} from '../../src/ui/session'

/** Plays a whole game through the interface's session, calling `see` on every screen. */
function run(seed: number, see: (session: Session) => void = () => {}): Session {
  const random = seededRandom(seed + 1)
  const any = <T,>(items: T[]) => items[Math.floor(random() * items.length)]
  let session = newSession(seed)
  for (let step = 0; step < 200; step += 1) {
    see(session)
    if (session.view.kind === 'review') return session
    const current = scene(session)
    if (current?.type === 'conversations') session = pick(session, any(current.options).id)
    else if (current?.type === 'event') session = choose(session, any(current.choices.filter((item) => !item.disabled)).id)
    else session = proceed(session)
  }
  throw new Error('The game never reached the review')
}

/** Everything the player reads on one screen, apart from the side panel. */
function words(session: Session): string {
  const current = scene(session)
  if (current?.type === 'event') {
    return [current.title, ...current.paragraphs, ...current.choices.flatMap((item) => [item.label, item.tradeoff])].join(' ')
  }
  if (current?.type === 'conversations') return current.options.map((item) => item.title).join(' ')
  if (current?.type === 'page') return [current.title, ...current.paragraphs].join(' ')
  throw new Error('Nothing on screen')
}

describe('the session', () => {
  test('the opening has two pages, then the first month', () => {
    const first = newSession(1)
    const second = proceed(first)
    expect(scene(first)).toMatchObject({ title: 'Your first day', button: 'Next' })
    expect(scene(second)).toMatchObject({ title: 'Six months to prove it', button: 'Take the job' })
    expect(load(store(second))).toEqual(second)
    expect(proceed(second).view).toEqual({ kind: 'briefing' })
  })

  test('playing through the interface matches playing the rules directly', () => {
    for (let seed = 0; seed < 100; seed += 1) {
      const { state } = run(seed)
      const picks = new Map(state.causes.map((cause) => [cause.eventId, cause.choiceId]))
      const direct = createInitialState(seed, contentVersion)
      playSixMonths(direct, events, {
        choose: (event) => picks.get(event.id),
        converse: (options) => options.find((item) => picks.has(item.id))?.id,
      })
      expect(state, `seed ${seed}`).toEqual(direct)
    }
  })

  test('every screen survives being stored and reloaded', () => {
    for (let seed = 0; seed < 20; seed += 1) {
      run(seed, (session) => expect(load(store(session))).toEqual(session))
    }
  })

  test('a save from different content is refused with a clear message', () => {
    const stored = store(newSession(1)).replaceAll(contentVersion, 'older')
    expect(() => load(stored)).toThrow(/content version changed/)
    expect(() => load('{broken')).toThrow(/Incompatible save/)
  })

  test('no screen shows an unfilled name', () => {
    for (let seed = 0; seed < 100; seed += 1) {
      run(seed, (session) => expect(words(session)).not.toMatch(/[{}]/))
    }
  })

  test('each month ends with what changed', () => {
    const months: number[] = []
    run(3, (session) => {
      if (session.view.kind !== 'month-end') return
      months.push(session.view.month)
      expect(session.view.notes.length).toBeGreaterThan(0)
    })
    expect(months).toEqual([1, 2, 3, 4, 5])
  })

  // An estimate, not a playtest: 230 words a minute, plus 20 seconds for each decision.
  test('a run reads as 20 to 30 minutes', () => {
    const games = 200
    let total = 0
    for (let seed = 0; seed < games; seed += 1) {
      const session = run(seed, (current) => {
        total += words(current).split(/\s+/).length / 230
        if (scene(current)?.type !== 'page') total += 1 / 3
      })
      expect(session.state.ended).toBe(true)
    }
    expect(total / games).toBeGreaterThan(20)
    expect(total / games).toBeLessThan(30)
  })
})
