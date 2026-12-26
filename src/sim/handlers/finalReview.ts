import { balance } from '../balance'
import { sectorIds, teammateIds } from '../cast'
import type { TeammateId } from '../../content/team'
import type { CauseEntry, GameState, SectorId } from '../state'

export type Verdict = 'confirmed' | 'extended' | 'fired'

export interface Review {
  verdict: Verdict
  /** The choices that mattered most, biggest first. */
  causes: CauseEntry[]
}

export function revealSectors(state: GameState): void {
  for (const id of sectorIds) state.sectors[id].revealed = true
}

/** What counts against the player at the review, with the sectors or teammates concerned. */
export type Problem =
  | { kind: 'public' | 'team' }
  | { kind: 'exposed'; sectors: SectorId[] }
  | { kind: 'left' | 'worn' | 'aggrieved'; teammates: TeammateId[] }

export function reviewProblems(state: GameState): Problem[] {
  const { review } = balance
  const team = teammateIds.map((id) => ({ id, ...state.teammates[id] }))
  const staff = team.filter((mate) => !mate.left)
  const ids = (mates: typeof team) => mates.map((mate) => mate.id)
  const sectors = sectorIds.filter((id) => state.sectors[id].level <= 1)
  const left = ids(team.filter((mate) => mate.left))
  const worn = ids(staff.filter((mate) => mate.strain >= review.nearBreakingStrain))
  const aggrieved = ids(staff.filter((mate) => mate.trust < review.aggrievedBelowTrust))
  const teamTrust = team.reduce((sum, mate) => sum + mate.trust, 0) / team.length

  const problems: Problem[] = []
  if (state.publicTrust < review.weakBelowPublicTrust) problems.push({ kind: 'public' })
  if (sectors.length > review.exposedSectorsAllowed) problems.push({ kind: 'exposed', sectors })
  if (left.length > 0) problems.push({ kind: 'left', teammates: left })
  if (teamTrust < review.confirmedAtTeamTrust) problems.push({ kind: 'team' })
  if (worn.length > 0) problems.push({ kind: 'worn', teammates: worn })
  if (aggrieved.length > 0) problems.push({ kind: 'aggrieved', teammates: aggrieved })
  return problems
}

export function verdict(state: GameState): Verdict {
  const { review } = balance
  const problems = reviewProblems(state).length
  if (state.publicTrust < review.firedBelowPublicTrust || problems >= 2) return 'fired'
  if (state.publicTrust >= review.confirmedAtPublicTrust && problems === 0) return 'confirmed'
  return 'extended'
}

export function finalReview(state: GameState): Review {
  // Sorting is stable, so ties keep the earlier choice first.
  const causes = [...state.causes].sort((a, b) => b.score - a.score).slice(0, balance.review.quotedCauses)
  return { verdict: verdict(state), causes }
}

/** The choices that cost the most public trust, worst first. Ties keep the earlier choice first. */
export function publicTrustCosts(state: GameState): CauseEntry[] {
  const lost = (cause: CauseEntry) => cause.publicTrust ?? 0
  return state.causes.filter((cause) => lost(cause) < 0)
    .sort((a, b) => lost(a) - lost(b)).slice(0, balance.review.quotedCauses)
}
