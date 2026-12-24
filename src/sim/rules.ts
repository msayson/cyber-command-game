import type { GameCondition, GameEffect, GameEvent } from '../content/schema'
import type { TeammateId } from '../content/team'
import { balance } from './balance'
import type { GameState } from './state'

export type SectorId = 'hospitals' | 'schools' | 'agencies'

export function clamp(value: number, minimum = 0, maximum = 100): number {
  return Math.max(minimum, Math.min(maximum, value))
}

export function resolveCast(event: GameEvent, castName: string): TeammateId | SectorId | undefined {
  const role = event.cast[castName]
  if (!role) return undefined
  if (role === 'incidentLead') return 'steve'
  if (role === 'partnerLead') return 'nadia'
  if (role === 'junior') return 'tomas'
  if (role === 'weakestSector') return 'hospitals'
  if (role === 'mostStrained') return 'steve'
  if (role === 'leastTrusted') return 'steve'
  return undefined
}

export function resolveFactName(event: GameEvent, fact: string): string {
  const dot = fact.indexOf('.')
  if (dot === -1) return fact
  const castName = fact.slice(0, dot)
  const leaf = fact.slice(dot + 1)
  const target = resolveCast(event, castName)
  return typeof target === 'string' && ['steve', 'nadia', 'tomas'].includes(target)
    ? `${target}.${leaf}`
    : fact
}

function getFact(state: GameState, event: GameEvent, fact: string): boolean {
  const name = resolveFactName(event, fact)
  return Boolean(state.facts[name])
}

export function matchesCondition(
  state: GameState,
  event: GameEvent | undefined,
  condition: GameCondition,
): boolean {
  if (condition.month) {
    const [start, end = start] = condition.month
    if (state.month < start || state.month > end) return false
  }
  if (condition.facts) {
    for (const fact of condition.facts) {
      if (!event || !getFact(state, event, fact)) return false
    }
  }
  if (condition.notFacts) {
    for (const fact of condition.notFacts) {
      if (event && getFact(state, event, fact)) return false
    }
  }
  if (condition.value) {
    const current = condition.value.name === 'budget'
      ? state.budget
      : condition.value.name === 'publicTrust'
        ? state.publicTrust
        : state.stress
    if (condition.value.above !== undefined && current <= condition.value.above) return false
    if (condition.value.below !== undefined && current >= condition.value.below) return false
  }
  if (condition.cooldown) {
    if (Boolean(state.facts[`cooldown.${condition.cooldown}.${state.month}`])) return false
  }
  return true
}

export function effectSize(size: string): number {
  if (size.startsWith('-')) {
    const positive = size.slice(1) as keyof typeof balance.effectSizes
    return -balance.effectSizes[positive]
  }
  return balance.effectSizes[size as keyof typeof balance.effectSizes] ?? 0
}

export function resolveEffectTarget(
  state: GameState,
  event: GameEvent,
  target: string,
): TeammateId | undefined {
  if (target in state.teammates) return target as TeammateId
  const resolved = resolveCast(event, target)
  return typeof resolved === 'string' && resolved in state.teammates
    ? resolved as TeammateId
    : undefined
}

export function applyEffect(state: GameState, event: GameEvent, effect: GameEffect): GameState {
  if (effect.if && !matchesCondition(state, event, effect.if)) return state

  switch (effect.type) {
    case 'budget':
      state.budget = clamp(state.budget + effect.amount, 0, Number.MAX_SAFE_INTEGER)
      break
    case 'publicTrust':
      state.publicTrust = clamp(state.publicTrust + effectSize(effect.size))
      break
    case 'stress':
      state.stress = clamp(state.stress + effectSize(effect.size))
      break
    case 'security': {
      const sector = state.sectors[effect.sector]
      sector.level = clamp(sector.level + effect.amount, 1, 3)
      break
    }
    case 'reveal':
      state.sectors[effect.sector].revealed = true
      break
    case 'trust': {
      const target = resolveEffectTarget(state, event, effect.who)
      if (target) state.teammates[target].trust = clamp(state.teammates[target].trust + effectSize(effect.size))
      break
    }
    case 'strain': {
      const target = resolveEffectTarget(state, event, effect.who)
      if (target) state.teammates[target].strain = clamp(state.teammates[target].strain + effectSize(effect.size))
      break
    }
    case 'skill': {
      const target = resolveEffectTarget(state, event, effect.who)
      if (target) {
        const skill = target === 'steve' ? 'response' : target === 'nadia' ? 'outreach' : 'response'
        state.teammates[target].skill[skill] = clamp(state.teammates[target].skill[skill] + effect.amount, 0, 5)
      }
      break
    }
    case 'busy': {
      const target = resolveEffectTarget(state, event, effect.who)
      if (target) {
        state.teammates[target].busy = true
        state.busy.teammates[target] = true
      } else if (effect.who === 'player') {
        state.busy.player = true
      }
      break
    }
    case 'remember': {
      state.facts[resolveFactName(event, effect.fact)] = true
      break
    }
    case 'forget':
      delete state.facts[resolveFactName(event, effect.fact)]
      break
    case 'schedule':
      state.scheduled.push({ fact: resolveFactName(event, effect.fact), dueMonth: state.month + effect.months })
      break
    case 'end':
      state.ended = true
      break
  }
  return state
}
