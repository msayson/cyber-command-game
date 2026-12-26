import type { GameEvent } from '../content/schema'
import { ruleFacts } from '../content/facts'
import type { GameCondition, GameEffect } from '../content/schema'
import type { TeammateId } from '../content/team'
import { balance } from './balance'
import { castSector, castTeammate, resolveFactName, sectorIds, type Cast } from './cast'
import type { GameState } from './state'

export function clamp(value: number, minimum = 0, maximum = 100): number {
  return Math.max(minimum, Math.min(maximum, value))
}

export function addStrain(state: GameState, id: TeammateId, points: number): void {
  state.teammates[id].strain = clamp(state.teammates[id].strain + points)
}

export function addTrust(state: GameState, id: TeammateId, points: number): void {
  state.teammates[id].trust = clamp(state.teammates[id].trust + points)
}

/** Nobody thinks better of the player in a month a colleague walks out. Drops stand. */
export function holdTrustAfterDeparture(state: GameState): void {
  const team = Object.values(state.teammates)
  if (!team.some((mate) => mate.left && !mate.startLeft)) return
  for (const mate of team) {
    if (!mate.left) mate.trust = Math.min(mate.trust, mate.startTrust)
  }
}

export function addStress(state: GameState, points: number): void {
  state.stress = clamp(state.stress + points)
  if (state.stress >= balance.stress.burnoutAt) {
    state.ended = true
    state.ending = 'burnout'
  }
}

/** Run once as each month ends, including month 6 as the board sits down. */
export function checkStressLimit(state: GameState): void {
  const { limitAt, limitMonths } = balance.stress
  state.limitMonths = state.stress >= limitAt ? state.limitMonths + 1 : 0
  if (state.limitMonths >= limitMonths) {
    state.ended = true
    state.ending = 'burnout'
  }
}

/** The board sitting down ends month 6: a player at their limit goes before the verdict. Safe to repeat. */
export function checkLimitBeforeReview(state: GameState, next: GameEvent | undefined): void {
  const { limitAt, limitMonths } = balance.stress
  if (next?.handler !== 'finalReview' || state.stress < limitAt || state.limitMonths < limitMonths - 1) return
  state.ended = true
  state.ending = 'burnout'
}

export function isInTraining(state: GameState, id: TeammateId): boolean {
  return Boolean(state.facts[`${id}.${ruleFacts.inTraining}`])
}

export function isActiveMonth(month: number): boolean {
  return month >= balance.activeMonths.first && month <= balance.activeMonths.last
}

function withinLimits(current: number, limits: { above?: number; below?: number }): boolean {
  return (limits.above === undefined || current > limits.above)
    && (limits.below === undefined || current < limits.below)
}

export function matchesCondition(state: GameState, cast: Cast, condition: GameCondition): boolean {
  if (condition.month) {
    const [start, end = start] = condition.month
    if (state.month < start || state.month > end) return false
  }
  const hasFact = (fact: string) => Boolean(state.facts[resolveFactName(cast, fact)])
  if (condition.facts && !condition.facts.every(hasFact)) return false
  if (condition.notFacts?.some(hasFact)) return false
  if (condition.anyFacts && !condition.anyFacts.some(hasFact)) return false
  if (condition.value && !withinLimits(state[condition.value.name], condition.value)) return false
  for (const person of condition.people ?? []) {
    const { trust, strain, skill, left } = state.teammates[castTeammate(cast, person.who)]
    // Nothing can be asked of someone who has gone.
    if (left) return false
    if (!withinLimits({ trust, strain, ...skill }[person.stat], person)) return false
  }
  const sectorFits = (item: NonNullable<GameCondition['sectors']>[number]) =>
    withinLimits(state.sectors[castSector(cast, item.sector)].level, item)
  if (condition.sectors && !condition.sectors.every(sectorFits)) return false
  if (condition.anySectors && !condition.anySectors.some(sectorFits)) return false
  return true
}

export function effectSize(size: string): number {
  const sign = size.startsWith('-') ? -1 : 1
  const points = balance.effectSizes[size.replace('-', '') as keyof typeof balance.effectSizes]
  if (points === undefined) throw new Error(`Unknown effect size "${size}"`)
  return sign * points
}

/** How much an effect counts when the final review ranks choices. */
export function effectScore(effect: GameEffect): number {
  switch (effect.type) {
    case 'publicTrust':
    case 'stress':
    case 'trust':
    case 'strain':
      return Math.abs(effectSize(effect.size)) * balance.reviewWeights[effect.type]
    case 'budget':
    case 'skill':
    case 'security':
      return Math.abs(effect.amount) * balance.reviewWeights[effect.type]
    default:
      return 0
  }
}

/** Apply one effect. Returns false if its `if` condition was not met. */
export function applyEffect(state: GameState, cast: Cast, effect: GameEffect): boolean {
  if (effect.if && !matchesCondition(state, cast, effect.if)) return false

  switch (effect.type) {
    case 'budget':
      state.budget = Math.max(0, state.budget + effect.amount)
      break
    case 'publicTrust':
      state.publicTrust = clamp(state.publicTrust + effectSize(effect.size))
      break
    case 'stress':
      addStress(state, effectSize(effect.size))
      break
    case 'security': {
      const sector = state.sectors[castSector(cast, effect.sector)]
      sector.level = clamp(sector.level + effect.amount, 1, 3)
      break
    }
    case 'reveal':
      state.sectors[castSector(cast, effect.sector)].revealed = true
      break
    case 'trust':
      addTrust(state, castTeammate(cast, effect.who), effectSize(effect.size))
      break
    case 'strain':
      addStrain(state, castTeammate(cast, effect.who), effectSize(effect.size))
      break
    case 'skill': {
      const { skill } = state.teammates[castTeammate(cast, effect.who)]
      skill[effect.skill] = clamp(skill[effect.skill] + effect.amount, 0, 5)
      break
    }
    case 'busy':
      if (effect.who === 'player') state.busy.player = true
      else state.busy.teammates[castTeammate(cast, effect.who)] = true
      break
    case 'remember':
      state.facts[resolveFactName(cast, effect.fact)] = true
      break
    case 'forget':
      delete state.facts[resolveFactName(cast, effect.fact)]
      break
    case 'schedule':
      state.scheduled.push({ fact: resolveFactName(cast, effect.fact), dueMonth: state.month + effect.months })
      break
    case 'end':
      if (state.ending === 'burnout') break
      state.ended = true
      state.ending = effect.result
      break
  }
  return true
}

/** A skilled handler covers an incident. Otherwise it lands on the incident lead and the player. */
export function handleIncident(state: GameState, handler: TeammateId): void {
  if (state.teammates[handler].skill.response >= balance.incident.coverResponse) return
  const lead = state.roles.incidentLead
  addStrain(state, lead, balance.incident.escalationStrain)
  addStress(state, balance.incident.escalationStress)
  state.busy.teammates[lead] = true
  state.busy.player = true
}

function revealOneSector(state: GameState): void {
  const unknown = sectorIds.find((id) => !state.sectors[id].revealed)
  if (unknown) state.sectors[unknown].revealed = true
}

/** The chosen teammate feels heard; everyone else present loses a little trust. */
export function applyConversation(state: GameState, chosen: TeammateId, distracted = false): void {
  for (const id of Object.keys(state.teammates) as TeammateId[]) {
    if (id === chosen) {
      addStrain(state, id, -balance.conversation.chosenStrain)
      addTrust(state, id, balance.conversation[distracted ? 'distractedTrust' : 'chosenTrust'])
      if (id === state.roles.partnerLead) revealOneSector(state)
    } else if (!state.teammates[id].left && !isInTraining(state, id)) {
      addTrust(state, id, balance.conversation.passedTrust)
    }
  }
}
