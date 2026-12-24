// Which picture a teammate gets. The files are public/portraits/<teammate>-<mood>.svg.
import type { TeammateId } from '../content/team'
import { words } from '../content/ui'
import { balance } from '../sim'

export const moods = ['rested', 'stretched', 'worn-out', 'worried', 'angry', 'proud'] as const
export type Mood = (typeof moods)[number]

/** The display word for a number, from the bands in `balance.display`. */
export const word = (scale: keyof typeof balance.display, value: number) =>
  words[scale][balance.display[scale].filter((from) => value >= from).length]

/** The mood a teammate's state shows. First match wins. "Proud" only follows a choice. */
export function mood({ trust, strain }: { trust: number; strain: number }): Mood {
  const [wary, guarded] = balance.display.trust
  const [stretched, worn] = balance.display.strain
  if (trust < wary) return 'angry'
  if (strain >= worn) return 'worn-out'
  if (trust < guarded) return 'worried'
  return strain >= stretched ? 'stretched' : 'rested'
}

export const portraitPath = (id: TeammateId, shown: Mood) => `portraits/${id}-${shown}.svg`
