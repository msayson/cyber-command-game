import { balance } from './balance'
import type { TeammateId } from '../content/team'
import type { SectorId } from './rules'

export interface TeammateState {
  trust: number
  strain: number
  skill: {
    response: number
    outreach: number
    analysis: number
  }
  busy: boolean
  left: boolean
}

export interface CauseEntry {
  month: number
  eventId: string
  choiceId: string
  cause: string
  score: number
}

export interface ScheduledFact {
  fact: string
  dueMonth: number
}

export interface GameState {
  seed: number
  contentVersion: string
  month: number
  budget: number
  publicTrust: number
  stress: number
  sectors: Record<SectorId, { level: number; revealed: boolean }>
  teammates: Record<TeammateId, TeammateState>
  facts: Record<string, string | number | boolean>
  causes: CauseEntry[]
  busy: { player: boolean; teammates: Partial<Record<TeammateId, boolean>> }
  scheduled: ScheduledFact[]
  ended: boolean
}

export function createInitialState(seed: number, contentVersion = '1.0.0'): GameState {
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
      busy: false,
      left: false,
    }
  }

  return {
    seed,
    contentVersion,
    month: 1,
    budget: balance.startingBudget,
    publicTrust: balance.startingPublicTrust,
    stress: balance.startingStress,
    sectors,
    teammates,
    facts: {},
    causes: [],
    busy: { player: false, teammates: {} },
    scheduled: [],
    ended: false,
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
