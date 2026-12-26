import { balance } from './balance'
import { roleCast, type FixedRole, type TeammateId } from '../content/team'
import type { Cast } from './cast'

export type SectorId = 'hospitals' | 'schools' | 'agencies'

export interface TeammateState {
  trust: number
  strain: number
  skill: {
    response: number
    outreach: number
    analysis: number
  }
  left: boolean
  /** Month ends in a row spent near breaking, and spent worn with broken trust. */
  nearBreakingMonths: number
  estrangedMonths: number
  /** Trust, and whether they had gone, as this month began. */
  startTrust: number
  startLeft: boolean
}

export interface CauseEntry {
  month: number
  eventId: string
  choiceId: string
  /** Final text, with names filled in. */
  cause: string
  cast: Cast
  score: number
  /** What the choice did to public trust. Left out if nothing. */
  publicTrust?: number
}

export interface ScheduledFact {
  fact: string
  dueMonth: number
}

export interface GameState {
  seed: number
  contentVersion: string
  month: number
  roles: Record<FixedRole, TeammateId>
  budget: number
  publicTrust: number
  stress: number
  sectors: Record<SectorId, { level: number; revealed: boolean }>
  teammates: Record<TeammateId, TeammateState>
  facts: Record<string, string | number | boolean>
  causes: CauseEntry[]
  busy: { player: boolean; teammates: Partial<Record<TeammateId, boolean>> }
  scheduled: ScheduledFact[]
  /** True between a month's last decision and the next month: only a resignation can happen. */
  closing: boolean
  ended: boolean
  /** Month ends in a row the player has spent at their limit. */
  limitMonths: number
  ending: 'resignation' | 'probation' | 'burnout' | 'teamGone' | 'none' | null
}

export function createInitialState(
  seed: number,
  contentVersion = '1.0.0',
  roles: Record<FixedRole, TeammateId> = roleCast,
): GameState {
  const sectors: Record<SectorId, { level: number; revealed: boolean }> = {
    hospitals: { level: 1, revealed: false },
    schools: { level: 1, revealed: false },
    agencies: { level: 1, revealed: false },
  }
  const sectorSeed = splitSeed(seed, 0x51a7)
  const random = seededRandom(sectorSeed)
  for (const sector of Object.keys(sectors) as SectorId[]) {
    sectors[sector].level = random() < 0.5 ? 1 : 2
  }

  const teammates = {} as Record<TeammateId, TeammateState>
  for (const id of ['steve', 'nadia', 'tomas'] as const) {
    const starting = balance.teammateStarting[id]
    teammates[id] = {
      trust: starting.trust,
      strain: starting.strain,
      skill: { ...starting.skill },
      left: false,
      nearBreakingMonths: 0,
      estrangedMonths: 0,
      startTrust: starting.trust,
      startLeft: false,
    }
  }

  return {
    seed,
    contentVersion,
    month: 1,
    roles: { ...roles },
    budget: balance.startingBudget,
    publicTrust: balance.startingPublicTrust,
    stress: balance.startingStress,
    sectors,
    teammates,
    facts: {},
    causes: [],
    busy: { player: false, teammates: {} },
    scheduled: [],
    closing: false,
    ended: false,
    ending: null,
    limitMonths: 0,
  }
}

export function splitSeed(seed: number, stream: number): number {
  let value = (seed ^ stream) >>> 0
  value ^= value << 13
  value ^= value >>> 17
  value ^= value << 5
  return value >>> 0
}

export function seededRandom(seed: number): () => number {
  let value = seed >>> 0
  return () => {
    value += 0x6d2b79f5
    let result = value
    result = Math.imul(result ^ (result >>> 15), result | 1)
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61)
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296
  }
}
