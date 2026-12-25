import { describe, expect, test } from 'vitest'
import { events } from '../../src/content'
import { eventSchema } from '../../src/content/schema'
import { validateEvents } from '../../scripts/check-content'

const byId = (id: string) => events.find((item) => item.id === id)!
const storyExample = byId('hospital-ransomware')
const poolExample = byId('good-press')
const conversationExample = byId('talk-lead-month-2')

describe('Phase 1A content format', () => {
  test('every story, pool and conversation event validates', () => {
    expect(validateEvents(events)).toEqual([])
    expect(new Set(events.map((item) => item.kind))).toEqual(new Set(['story', 'pool', 'conversation']))
  })

  test('event schema rejects missing required choice text', () => {
    const result = eventSchema.safeParse({
      id: 'broken',
      status: 'draft',
      kind: 'story',
      title: 'Broken event',
      when: { month: [1, 1] },
      text: 'This event is missing choices.',
      choices: [],
    })

    expect(result.success).toBe(false)
  })

  test('content check rejects duplicate IDs', () => {
    const errors = validateEvents([storyExample, { ...storyExample }])
    expect(errors.some((error) => error.includes('Duplicate event ID'))).toBe(true)
  })

  test('content check rejects unknown facts', () => {
    const broken = structuredClone(poolExample)
    broken.when.facts = ['unknown_fact']
    const errors = validateEvents([broken])
    expect(errors.some((error) => error.includes('unknown fact'))).toBe(true)
  })

  test('content check rejects impossible month ranges', () => {
    const broken = structuredClone(storyExample)
    broken.when.month = [5, 2]
    const errors = validateEvents([broken])
    expect(errors.some((error) => error.includes('impossible month range'))).toBe(true)
  })

  test('content check rejects unknown text tokens', () => {
    const broken = structuredClone(storyExample)
    broken.text = '{unknown} must be defined.'
    const errors = validateEvents([broken])
    expect(errors.some((error) => error.includes('unknown text token'))).toBe(true)
  })

  test('only event 3 may have no free choice', () => {
    expect(validateEvents(events).filter((error) => error.includes('no free choice'))).toEqual([])
    expect(byId('fund-two-of-three').choices.every((option) => (option.cost ?? 0) > 0)).toBe(true)
  })

  test('content check rejects events with no free choice', () => {
    const broken = structuredClone(storyExample)
    broken.choices = broken.choices.map((choice) => ({ ...choice, cost: 3 }))
    const errors = validateEvents([broken])
    expect(errors.some((error) => error.includes('no free choice'))).toBe(true)
  })

  test('content check rejects too many custom handlers', () => {
    const broken = [
      structuredClone(storyExample),
      structuredClone(poolExample),
      structuredClone(conversationExample),
      ...['four', 'five', 'six'].map((n) => ({ ...structuredClone(storyExample), id: `handler-${n}`, handler: 'finalReview' as const })),
    ]
    broken[0].handler = 'resignation'
    broken[1].handler = 'resignation'
    broken[2].handler = 'finalReview'
    const errors = validateEvents(broken)
    expect(errors.some((error) => error.includes('More than 5 custom handlers'))).toBe(true)
  })

  test('content check requires conversations to say who they are with', () => {
    const errors = validateEvents([{ ...conversationExample, with: undefined }])
    expect(errors.some((error) => error.includes('needs "with"'))).toBe(true)
  })

  test('content check rejects limits no value can meet', () => {
    const broken = structuredClone(storyExample)
    broken.when.people = [{ who: 'lead', stat: 'response', above: 5 }]
    const errors = validateEvents([broken])
    expect(errors.some((error) => error.includes('impossible limit'))).toBe(true)
  })

  test('a fact read only by a choice counts as read', () => {
    const reader = structuredClone(storyExample)
    reader.choices[0].requires = { facts: ['briefing_complete'] }
    const errors = validateEvents([reader])
    expect(errors).not.toContain('Fact "briefing_complete" is never read')
  })
})
