import { describe, expect, test } from 'vitest'
import { contentVersion, events } from '../../src/content'
import { verdicts, conversationDistracted, burnout, labels } from '../../src/content/ui'
import { validateEvents } from '../../scripts/check-content'
import { addStress, choiceOffers, createInitialState, deserializeSave, playMonth, serializeSave } from '../../src/sim'
import { choose, load, newSession, scene, store, type Session } from '../../src/ui/session'

/** A talk with the junior, held at the given stress. */
function talk(stress: number): Session {
  const session = newSession(1)
  session.state.month = 2
  session.state.stress = stress
  return { ...session, view: { kind: 'decide', conversationId: 'talk-junior-month-2' } }
}

const firstChoice = (session: Session) => {
  const shown = scene(session)!
  return shown.type === 'event' ? shown.choices.find((choice) => !choice.disabled)!.id : ''
}

describe('a distracted conversation', () => {
  test.each([[59, 10, false], [60, 5, true]])('at stress %i gains %i trust', (stress, gain, told) => {
    // Compare with the same choice's own trust effects, which stress doesn't touch.
    const calm = talk(0)
    const calmGain = choose(calm, firstChoice(calm)).state.teammates.tomas.trust - calm.state.teammates.tomas.trust
    const before = talk(stress)
    const after = choose(before, firstChoice(before))
    expect(after.state.teammates.tomas.trust - before.state.teammates.tomas.trust).toBe(calmGain - (10 - gain))
    expect(scene(after)!.paragraphs.includes(conversationDistracted)).toBe(told)
  })

  test('costs those passed over the same', () => {
    const before = talk(90)
    const after = choose(before, firstChoice(before))
    expect(after.state.teammates.nadia.trust).toBe(before.state.teammates.nadia.trust - 3)
  })
})

describe('burnout', () => {
  test.each([[99, false], [100, true]])('stress %i ends the game: %s', (stress, over) => {
    const state = createInitialState(1, contentVersion)
    state.stress = 90
    addStress(state, stress - 90)
    expect(state.ended).toBe(over)
    expect(state.ending).toBe(over ? 'burnout' : null)
  })

  test('nothing more happens once it has', () => {
    const state = createInitialState(1, contentVersion)
    addStress(state, 100)
    playMonth(state, events, {})
    expect(state.causes).toEqual([])
    expect(deserializeSave(serializeSave(state), contentVersion).ending).toBe('burnout')
  })

  test('the screens go to its own ending, which survives a reload', () => {
    const session = newSession(1)
    session.state.stress = 99
    const choice = events.find((event) => event.id === 'hospital-ransomware')!.choices
      .find((item) => item.effects.some((effect) => effect.type === 'stress' && !effect.size.startsWith('-')))!
    const last = choose({ ...session, view: { kind: 'decide', conversationId: null } }, choice.id)
    // A game over shows at once.
    expect(last.view.kind).toBe('review')

    const over = load(store(last))
    const shown = scene(over)!
    expect(over.view.kind).toBe('review')
    expect(shown.title).toBe(burnout.title)
    expect(shown.paragraphs).toContain(choice.cause.replace(/\{\w+\}/g, 'Steve'))
    for (const verdict of Object.values(verdicts)) expect(shown.title).not.toBe(verdict.title)
  })
})

describe('too tired for the careful option', () => {
  const careful = [
    ['hospital-ransomware', 'coordinate-team'],
    ['hospital-pushback', 'compromise'],
    ['benefits-breach', 'both-lead'],
    ['resignation', 'investigate'],
  ]
  const byId = (id: string) => events.find((event) => event.id === id)!
  const offer = (eventId: string, choiceId: string, stress: number) => {
    const state = createInitialState(1, contentVersion)
    state.stress = stress
    state.teammates.steve.trust = 80
    return choiceOffers(state, byId(eventId)).find((item) => item.id === choiceId)!.status
  }

  test.each(careful)('%s: %s goes at 75', (eventId, choiceId) => {
    expect(offer(eventId, choiceId, 74)).toBe('available')
    expect(offer(eventId, choiceId, 75)).toBe('tired')
  })

  test('something the player has not earned stays hidden, however tired', () => {
    const state = createInitialState(1, contentVersion)
    state.stress = 90
    state.teammates.steve.trust = 10
    expect(choiceOffers(state, byId('resignation')).find((item) => item.id === 'investigate')!.status).toBe('locked')
  })

  test('no event drops below two options at any stress', () => {
    for (const event of events.filter((item) => item.choices.some((choice) => choice.requires?.value?.name === 'stress'))) {
      expect(event.choices.filter((choice) => !choice.requires && !choice.cost).length).toBeGreaterThanOrEqual(2)
    }
    expect(validateEvents(events)).toEqual([])
  })

  test('the content check rejects a gate that leaves one option, or uses another number', () => {
    const broken = structuredClone(byId('hospital-ransomware'))
    broken.choices = broken.choices.slice(1)
    expect(validateEvents([broken]).join()).toContain('two options')
    const odd = structuredClone(byId('hospital-ransomware'))
    odd.choices[2].requires = { value: { name: 'stress', below: 50 } }
    expect(validateEvents([odd]).join()).toContain('stress gate')
  })

  test('the screen shows it disabled and says why', () => {
    const session = newSession(1)
    session.state.stress = 75
    const shown = scene({ ...session, view: { kind: 'decide', conversationId: null } })!
    const choice = shown.type === 'event' ? shown.choices.find((item) => item.id === 'coordinate-team')! : undefined
    expect(choice).toMatchObject({ disabled: true, price: labels.tooTired })
  })
})
