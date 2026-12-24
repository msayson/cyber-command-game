import { describe, expect, test } from 'vitest'
import type { TeammateId } from '../../src/content/team'
import { newSession, scene } from '../../src/ui/session'

describe('the board account', () => {
  function splitIt(gone: TeammateId[]) {
    const session = newSession(1)
    session.state.month = 6
    for (const id of gone) Object.assign(session.state.teammates[id], { left: true, trust: 10 })
    const shown = scene({ ...session, view: { kind: 'decide', conversationId: 'board-week' } })!
    return shown.type === 'event' ? shown.choices.find((choice) => choice.id === 'split-it')!.tradeoff : ''
  }

  test('speaks of both only while both are here', () => {
    expect(splitIt([])).toContain('Both of them')
    for (const gone of [['nadia'], ['tomas'], ['nadia', 'tomas']] as TeammateId[][]) {
      expect(splitIt(gone)).not.toMatch(/both/i)
    }
  })
})
