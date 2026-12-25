import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { sectorIds } from '../../src/sim'
import { SectorIcon } from '../../src/ui/SectorIcon'

const draw = (id: (typeof sectorIds)[number], level: number | null) =>
  renderToStaticMarkup(createElement(SectorIcon, { id, level }))
const count = (markup: string, part: string) => markup.split(part).length - 1
/** The drawing with all colour taken out: it has none of its own. */
const colours = /#[0-9a-f]{3,8}\b|rgb|hsl|var\(--/i

describe.each(sectorIds)('%s icon', (id) => {
  test.each([[1, 0], [2, 1], [3, 2]])('at level %i has %i circles around it', (level, circles) => {
    const markup = draw(id, level)
    expect(count(markup, 'class="layer"')).toBe(circles)
    expect(count(markup, '<circle')).toBe(circles)
    expect(markup).not.toContain('stroke-dasharray')
  })

  test('has a dashed ring and a question mark while unknown', () => {
    const markup = draw(id, null)
    expect(count(markup, 'class="layer"')).toBe(0)
    expect(markup).toContain('stroke-dasharray')
    expect(markup).toContain('>?<')
  })

  test('relies on shape, not colour', () => {
    for (const level of [null, 1, 2, 3]) expect(draw(id, level)).not.toMatch(colours)
  })
})

test('the three sectors are drawn differently', () => {
  expect(new Set(sectorIds.map((id) => draw(id, 1))).size).toBe(3)
})
