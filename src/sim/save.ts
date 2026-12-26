import { z } from 'zod'
import { balance } from './balance'
import type { GameState } from './state'

export interface SaveEnvelope {
  saveVersion: number
  contentVersion: string
  state: GameState
}

const teammateId = z.enum(['steve', 'nadia', 'tomas'])
const sectorId = z.enum(['hospitals', 'schools', 'agencies'])

const teammateSaveSchema = z.object({
  trust: z.number(),
  strain: z.number(),
  skill: z.object({
    response: z.number(),
    outreach: z.number(),
    analysis: z.number(),
  }),
  left: z.boolean(),
  nearBreakingMonths: z.number(),
  estrangedMonths: z.number(),
  startTrust: z.number(),
  startLeft: z.boolean(),
})

export const saveEnvelopeSchema = z.object({
  saveVersion: z.literal(balance.saveVersion),
  contentVersion: z.string().min(1),
  state: z.object({
    seed: z.number(),
    contentVersion: z.string(),
    month: z.number().int().min(1).max(6),
    roles: z.object({ incidentLead: teammateId, partnerLead: teammateId, junior: teammateId }),
    budget: z.number(),
    publicTrust: z.number(),
    stress: z.number(),
    sectors: z.record(sectorId, z.object({
      level: z.number(),
      revealed: z.boolean(),
    })),
    teammates: z.object({
      steve: teammateSaveSchema,
      nadia: teammateSaveSchema,
      tomas: teammateSaveSchema,
    }),
    facts: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
    causes: z.array(z.object({
      month: z.number(),
      eventId: z.string(),
      choiceId: z.string(),
      cause: z.string(),
      cast: z.record(z.string(), z.union([teammateId, sectorId])),
      score: z.number(),
      publicTrust: z.number().optional(),
    })),
    busy: z.object({
      player: z.boolean(),
      teammates: z.record(z.string(), z.boolean()),
    }),
    scheduled: z.array(z.object({
      fact: z.string(),
      dueMonth: z.number(),
    })),
    closing: z.boolean(),
    ended: z.boolean(),
    ending: z.enum(['resignation', 'probation', 'burnout', 'teamGone', 'none']).nullable(),
  limitMonths: z.number(),
  }),
})

export function serializeSave(state: GameState): string {
  const envelope: SaveEnvelope = {
    saveVersion: balance.saveVersion,
    contentVersion: state.contentVersion,
    state,
  }
  return JSON.stringify(envelope)
}

export function deserializeSave(
  serialized: string,
  currentContentVersion: string,
): GameState {
  const parsed: unknown = JSON.parse(serialized)
  const envelopeResult = saveEnvelopeSchema.safeParse(parsed)
  if (!envelopeResult.success) {
    throw new Error(`Incompatible save: unsupported save or state format`)
  }
  if (envelopeResult.data.saveVersion !== balance.saveVersion) {
    throw new Error(`Incompatible save: unsupported save version`)
  }
  if (envelopeResult.data.contentVersion !== currentContentVersion) {
    throw new Error(`Incompatible save: content version changed from ${envelopeResult.data.contentVersion} to ${currentContentVersion}`)
  }
  return envelopeResult.data.state as unknown as GameState
}
