import { existsSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { events, teammates } from '../../src/content'
import type { TeammateId } from '../../src/content/team'
import { createInitialState, teammateIds, type GameState } from '../../src/sim'
import { mood, moods, portraitPath } from '../../src/ui/portraits'
import { newSession, scene, type View } from '../../src/ui/session'

describe('mood', () => {
  test.each([
    [50, 20, 'rested'],
    [50, 30, 'stretched'],
    [50, 45, 'worn-out'],
    [50, 60, 'worn-out'],
    [34, 20, 'worried'],
    [34, 30, 'worried'],
    [34, 45, 'worn-out'],
    [20, 60, 'angry'],
  ])('trust %i and strain %i look %s', (trust, strain, expected) => {
    expect(mood({ trust, strain })).toBe(expected)
  })

  test('every teammate has a picture for every mood', () => {
    expect(moods).toHaveLength(6)
    for (const id of teammateIds) for (const item of moods) expect(existsSync(`public/${portraitPath(id, item)}`)).toBe(true)
  })
})

describe('who is on stage', () => {
  const swapped = { incidentLead: 'nadia', partnerLead: 'steve', junior: 'tomas' } as const

  function onStage(view: View, setup: (state: GameState) => void = () => {}, roles?: Record<'incidentLead' | 'partnerLead' | 'junior', TeammateId>) {
    const session = newSession(1)
    if (roles) session.state = createInitialState(1, session.state.contentVersion, roles)
    setup(session.state)
    return scene({ ...session, view })!.cast
  }
  const event = (id: string) => ({ kind: 'decide', conversationId: id }) as const
  const month = (value: number) => (state: GameState) => { state.month = value }

  test.each([
    ['hospital-ransomware', ['steve', 'nadia', 'tomas']],
    ['fund-two-of-three', ['steve', 'nadia']],
    ['vendor-offer', ['nadia']],
    ['probation-review', []],
  ])('%s shows the teammates its title and text name', (id, expected) => {
    expect(onStage(event(id))).toEqual(expected)
  })

  test('a conversation shows only the teammate spoken to', () => {
    // The junior's talk also mentions whoever looks most worn.
    expect(onStage(event('talk-junior-month-2'))).toEqual(['tomas'])
  })

  test('the conversation picker shows everyone available', () => {
    const session = newSession(1)
    session.state.month = 2
    session.state.causes = events.filter((item) => item.kind !== 'conversation')
      .map((item) => ({ month: 2, eventId: item.id, choiceId: '', cause: '', cast: {}, score: 0 }))
    const shown = scene({ ...session, view: { kind: 'decide', conversationId: null } })!
    expect(shown.type).toBe('conversations')
    expect(shown.cast).toEqual(['steve', 'nadia', 'tomas'])
  })

  test.each([2, 3, 4, 5])('month %i lists people to talk to in team order', (value) => {
    const names = teammateIds.map((id) => teammates[id].name as string)
    for (const roles of [undefined, swapped]) {
      const session = newSession(1)
      if (roles) session.state = createInitialState(1, session.state.contentVersion, roles)
      session.state.month = value
      session.state.causes = events.filter((item) => item.kind !== 'conversation')
        .map((item) => ({ month: value, eventId: item.id, choiceId: '', cause: '', cast: {}, score: 0 }))
      const shown = scene({ ...session, view: { kind: 'decide', conversationId: null } })!
      if (shown.type !== 'conversations') throw new Error('Expected the conversation picker')
      const listed = shown.options.map((option) => option.with)
      expect(listed.length).toBeGreaterThan(1)
      expect(listed).toEqual(names.filter((name) => listed.includes(name)))
      expect(shown.cast.map((id) => teammates[id].name)).toEqual(listed)
    }
  })

  test('month end lists everyone in team order', () => {
    const shown = scene({ ...newSession(1), view: { kind: 'month-end', month: 1, notes: [], moved: {} } })!
    expect(shown.reactions!.map((item) => item.id)).toEqual(['steve', 'nadia', 'tomas'])
  })

  test('a briefing shows the teammates it names', () => {
    expect(onStage({ kind: 'briefing' }, month(1))).toEqual(['steve'])
    expect(onStage({ kind: 'briefing' }, month(6))).toEqual([])
  })

  test('the opening shows nobody until it introduces the team', () => {
    expect(onStage({ kind: 'intro' })).toEqual([])
    expect(onStage({ kind: 'intro', team: true })).toEqual(['steve', 'nadia', 'tomas'])
  })

  test('a different incident lead is shown in the lead\'s place', () => {
    expect(onStage({ kind: 'briefing' }, month(1), swapped)).toEqual(['nadia'])
    expect(onStage(event('fund-two-of-three'), () => {}, swapped)).toEqual(['steve', 'nadia'])
    expect(teammates.nadia.name).toBe('Nadia')
  })
})
