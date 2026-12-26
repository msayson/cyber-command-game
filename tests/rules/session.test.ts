import { describe, expect, test } from 'vitest'
import { contentVersion, events } from '../../src/content'
import { applyChoice, createInitialState, playSixMonths, seededRandom } from '../../src/sim'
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

describe('a dismissal says why', () => {
  type State = Session['state']
  const cause = (text: string, score: number, publicTrust?: number) =>
    ({ month: 4, eventId: text, choiceId: '', cause: text, cast: {}, score, publicTrust })
  function dismissed(change: (state: State) => void) {
    const session = newSession(1)
    session.state.publicTrust = 60
    for (const sector of Object.values(session.state.sectors)) sector.level = 2
    for (const mate of Object.values(session.state.teammates)) Object.assign(mate, { trust: 60, strain: 20 })
    session.state.causes = [cause('Big, no loss', 90), cause('Gain', 80, 10), cause('Small loss', 5, -5), cause('Worst loss', 20, -15), cause('Loss', 10, -10), cause('Late small loss', 70, -5)]
    change(session.state)
    const shown = scene({ ...session, view: { kind: 'review' } })!
    expect(shown.title).toBe('Dismissed')
    return shown.paragraphs
  }
  const quoted = (lines: string[], heading: string) =>
    lines.slice(lines.indexOf(heading) + 1, lines.indexOf('Where each sector stands'))

  test('public trust alone: one reason, and only what cost the most of it, worst first', () => {
    const lines = dismissed((state) => { state.publicTrust = 25 })
    expect(lines[1]).toBe("The letter on top of it gives one reason. You lost the public's trust.")
    expect(lines).not.toContain('What the board remembers')
    expect(quoted(lines, "What cost you the public's trust")).toEqual(['Worst loss', 'Loss', 'Small loss'])
  })

  test('every problem is named', () => {
    const lines = dismissed((state) => {
      state.publicTrust = 40
      state.sectors.hospitals.level = 1
      state.sectors.agencies.level = 1
      state.teammates.steve.left = true
      state.teammates.nadia.strain = 60
      state.teammates.tomas.trust = 0
    })
    expect(lines[1]).toBe('The letter on top of it gives the reasons. The public was losing trust in you. You left hospitals and government agencies exposed. '
      + 'You lost Steve. You lost the trust of your team. You wore Nadia to the edge. You broke faith with Tomas.')
    expect(lines).toContain("What cost you the public's trust")
  })

  test('with the public content, it quotes the biggest choices as before', () => {
    const lines = dismissed((state) => { state.teammates.steve.left = true; state.teammates.nadia.strain = 60 })
    expect(lines[1]).not.toMatch(/public/)
    expect(quoted(lines, 'What the board remembers')).toEqual(['Big, no loss', 'Gain', 'Late small loss'])
  })

  test('what each choice did to public trust survives a save', () => {
    const last = run(3)
    const { causes, publicTrust } = last.state
    expect(causes.some((item) => (item.publicTrust ?? 0) < 0)).toBe(true)
    expect(50 + causes.reduce((sum, item) => sum + (item.publicTrust ?? 0), 0)).toBe(publicTrust)
    expect(load(store(last)).state.causes).toEqual(causes)
  })
})

describe('the message from an unknown sender', () => {
  const sent = (lines: string[]) => lines.filter((text) => text.includes('You fixed the wrong thing'))
  type Sector = 'hospitals' | 'schools' | 'agencies'
  test.each<[string, Sector[], ('steve' | 'nadia' | 'tomas')[], number, boolean]>([
    ['nothing exposed, everyone here', [], [], 60, false],
    ['the same, dismissed over public trust', [], [], 25, false],
    ['only hospitals exposed', ['hospitals'], [], 60, false],
    ['only schools exposed', ['schools'], [], 25, false],
    ['agencies exposed', ['agencies'], [], 60, true],
    ['hospitals and schools exposed', ['hospitals', 'schools'], [], 60, true],
    ['every sector exposed', ['hospitals', 'schools', 'agencies'], [], 60, true],
    ['Steve gone', [], ['steve'], 60, true],
    ['Tomas gone', [], ['tomas'], 25, true],
  ])('%s', (_, exposed, gone, publicTrust, expected) => {
    const session = newSession(1)
    session.state.publicTrust = publicTrust
    for (const [id, sector] of Object.entries(session.state.sectors)) sector.level = exposed.includes(id as Sector) ? 1 : 2
    for (const mate of Object.values(session.state.teammates)) Object.assign(mate, { trust: 60, strain: 20 })
    for (const id of gone) session.state.teammates[id].left = true
    const { paragraphs } = scene({ ...session, view: { kind: 'review' } })!
    expect(sent(paragraphs)).toHaveLength(expected ? 1 : 0)
    if (expected) expect(sent(paragraphs)[0]).toBe(paragraphs.at(-1))
  })

  test('it never comes before the verdict', () => {
    for (let seed = 0; seed < 20; seed += 1) {
      run(seed, (session) => {
        if (session.view.kind !== 'review') expect(sent([words(session)])).toEqual([])
      })
    }
  })
})

describe('an extended probation says what held the player back', () => {
  type State = Session['state']
  test.each<[string, (state: State) => void, string]>([
    ['weak public trust', (state) => { state.publicTrust = 40 }, 'the public, who are not yet sure'],
    ['public trust just short', (state) => { state.publicTrust = 47 }, 'almost on your side'],
    ['exposed sectors', (state) => { state.sectors.hospitals.level = 1; state.sectors.agencies.level = 1 }, 'still exposed: hospitals and government agencies.'],
    ['one departure', (state) => { state.teammates.steve.left = true }, 'the empty chair where Steve used to sit'],
    ['several departures', (state) => { state.teammates.steve.left = true; state.teammates.tomas.left = true }, 'the empty chairs where Steve and Tomas used to sit'],
    ['a distant team', (state) => { for (const mate of Object.values(state.teammates)) mate.trust = 40 }, 'no longer quite with you'],
    ['a worn teammate', (state) => { state.teammates.nadia.strain = 60 }, 'was Nadia, worn to the edge'],
    ['a grudge', (state) => { state.teammates.tomas.trust = 25 }, 'was Tomas, still at work and not ready to forgive you'],
  ])('%s', (_, change, expected) => {
    const session = newSession(1)
    session.state.publicTrust = 60
    for (const sector of Object.values(session.state.sectors)) sector.level = 2
    for (const mate of Object.values(session.state.teammates)) Object.assign(mate, { trust: 60, strain: 20 })
    change(session.state)
    const shown = scene({ ...session, view: { kind: 'review' } })!
    expect(shown.title).toBe('Probation extended')
    const lines = shown.paragraphs.filter((text) => text.startsWith('What gave them pause'))
    expect(lines).toHaveLength(1)
    expect(lines[0]).toContain(expected)
    expect(lines[0]).not.toMatch(/[{}]/)
  })
})

test.each([
  ['hospitals-schools', 'The deputy.'],
  ['hospitals-deputy', 'The schools.'],
  ['schools-deputy', 'The hospitals.'],
])('after funding %s, month 5 names what was left out', (choiceId, expected) => {
  const session = newSession(1)
  const event = events.find((item) => item.id === 'fund-two-of-three')!
  applyChoice(session.state, event, event.choices.find((item) => item.id === choiceId)!)
  session.state.month = 5
  const text = words({ ...session, view: { kind: 'briefing' } })
  expect(text).toContain(`left something unfunded. ${expected} It is`)
  expect(text).not.toMatch(/[{}]/)
})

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
