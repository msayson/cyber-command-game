import { expect, test } from 'vitest'
import { eventSchema } from '../../src/content/schema'

test('vitest runs', () => expect(1 + 1).toBe(2))

test('event schema rejects missing choices', () => {
  const result = eventSchema.safeParse({
    id: 'broken',
    month: 1,
    title: 'Broken event',
    prompt: 'This event has no choices.',
  })

  expect(result.success).toBe(false)
})
