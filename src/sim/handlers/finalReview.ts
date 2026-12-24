import { balance } from '../balance'
import { sectorIds, teammateIds } from '../cast'
import type { CauseEntry, GameState } from '../state'

export type Verdict = 'confirmed' | 'extended' | 'fired'

export interface Review {
  verdict: Verdict
  /** The choices that mattered most, biggest first. */
  causes: CauseEntry[]
}

export function revealSectors(state: GameState): void {
  for (const id of sectorIds) state.sectors[id].revealed = true
}

export function verdict(state: GameState): Verdict {
  const { review } = balance
  const weakSector = sectorIds.some((id) => state.sectors[id].level <= 1)
  const someoneLeft = teammateIds.some((id) => state.teammates[id].left)
  const problems = [state.publicTrust < review.weakBelowPublicTrust, weakSector, someoneLeft].filter(Boolean).length

  if (state.publicTrust < review.firedBelowPublicTrust || problems >= 2) return 'fired'
  const teamTrust = teammateIds.reduce((sum, id) => sum + state.teammates[id].trust, 0) / teammateIds.length
  const teamBehind = teamTrust >= review.confirmedAtTeamTrust
  if (state.publicTrust >= review.confirmedAtPublicTrust && teamBehind && !weakSector && !someoneLeft) return 'confirmed'
  return 'extended'
}

export function finalReview(state: GameState): Review {
  // Sorting is stable, so ties keep the earlier choice first.
  const causes = [...state.causes].sort((a, b) => b.score - a.score).slice(0, balance.review.quotedCauses)
  return { verdict: verdict(state), causes }
}
