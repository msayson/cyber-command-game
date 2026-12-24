// Which picture a teammate gets. The files are public/portraits/<teammate>-<mood>.svg.
import type { TeammateId } from '../content/team'
import { balance } from '../sim'

export const moods = ['rested', 'stretched', 'worn-out', 'worried', 'angry', 'proud'] as const
export type Mood = (typeof moods)[number]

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
