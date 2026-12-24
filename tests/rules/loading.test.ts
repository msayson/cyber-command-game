import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'
import { loadContent } from '../../scripts/load-content'
import { contentVersion } from '../../src/content'
import { createInitialState, deserializeSave, playSixMonths, serializeSave } from '../../src/sim'

const eventCount = readdirSync('src/content/events').length

test('the sim command can load every event', () => {
  const output = execFileSync(process.execPath, ['--import', 'tsx', 'scripts/sim.ts', '5000'], { encoding: 'utf8' })
  expect(output).toContain(`${eventCount} events`)
}, 120_000)

test('a new pool event needs only its own file, and changes the content version', async () => {
  // Kept inside the project so that packages still resolve.
  const root = mkdtempSync(path.resolve('tmp-content-'))
  try {
    cpSync('src', path.join(root, 'src'), { recursive: true })
    const folder = path.join(root, 'src/content/events')
    const source = readFileSync(path.join(folder, '15-good-press.ts'), 'utf8')
    writeFileSync(path.join(folder, '16-new-pool.ts'), source.replace("id: 'good-press'", "id: 'new-pool', weight: 1000"))

    const added = await loadContent(root)
    expect(added.events).toHaveLength(eventCount + 1)
    const state = createInitialState(1, added.contentVersion)
    playSixMonths(state, added.events, { choose: (_, ids) => ids[0], converse: (items) => items[0].id })
    expect(state.causes.map((cause) => cause.eventId)).toContain('new-pool')

    expect(added.contentVersion).not.toBe(contentVersion)
    const old = serializeSave(createInitialState(1, contentVersion))
    expect(() => deserializeSave(old, added.contentVersion)).toThrow(/content version changed/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}, 30_000)
