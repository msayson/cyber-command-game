import { describe, expect, test } from 'vitest'
import { buildReport, formatReport, targets } from '../../scripts/report'
import { contentVersion, events } from '../../src/content'
import { choice, event, talks } from './fixtures'

describe('the balance report', () => {
  const fixtures = [
    event('pick', { when: { month: [2, 2] }, choices: [
      choice('gain', [{ type: 'publicTrust', size: 'medium' }]),
      choice('lesser', [{ type: 'publicTrust', size: 'small' }]),
    ] }),
    event('unreachable', { when: { month: [2, 2], facts: ['deputy_funded'] } }),
    ...talks,
  ]
  const report = buildReport(fixtures, 'test', 20)

  test('flags an option that is worse in every way than another', () => {
    expect(report.dominated).toContain('pick: lesser is beaten by gain')
    expect(report.dominated).not.toContain('pick: gain is beaten by lesser')
  })

  test('flags events and options that never appear', () => {
    expect(formatReport(report)).toMatch(/unreachable 0\.0% NEVER/)
    expect(targets(report).find((item) => item.name === 'Every event and option appears')?.met).toBe(false)
  })

  test('the same content and number of games give the same report', () => {
    expect(buildReport(fixtures, 'test', 20)).toEqual(report)
  })
})

// `npm run sim` checks the same targets over 10,000 games. This smaller run guards them in `npm run check`.
describe('demo balance', () => {
  const list = targets(buildReport(events, contentVersion, 2000, 100))

  test.each(list.map((item) => [item.name, item] as const))('%s', (_, target) => {
    expect(target.met, target.value).toBe(true)
  })
}, 120_000)
