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
  const team = teammateIds.map((id) => state.teammates[id])
  const exposed = sectorIds.filter((id) => state.sectors[id].level <= 1).length
  const tooExposed = exposed > review.exposedSectorsAllowed
  const someoneLeft = team.some((mate) => mate.left)
  const teamBehind = team.reduce((sum, mate) => sum + mate.trust, 0) / team.length >= review.confirmedAtTeamTrust
  const nearBreaking = team.some((mate) => !mate.left && mate.strain >= review.nearBreakingStrain)
  const aggrieved = team.some((mate) => !mate.left && mate.trust < review.aggrievedBelowTrust)
  const problems = [
    state.publicTrust < review.weakBelowPublicTrust, tooExposed, someoneLeft, !teamBehind, nearBreaking, aggrieved,
  ].filter(Boolean).length

  if (state.publicTrust < review.firedBelowPublicTrust || problems >= 2) return 'fired'
  if (state.publicTrust >= review.confirmedAtPublicTrust && problems === 0) return 'confirmed'
  return 'extended'
}

export function finalReview(state: GameState): Review {
  // Sorting is stable, so ties keep the earlier choice first.
  const causes = [...state.causes].sort((a, b) => b.score - a.score).slice(0, balance.review.quotedCauses)
  return { verdict: verdict(state), causes }
}
