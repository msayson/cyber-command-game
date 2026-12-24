import type { Choice, GameEvent } from '../content/schema'
import type { GameState } from './state'
import { applyEffect, matchesCondition, resolveEffectTarget } from './rules'

export interface ChoiceResult {
  state: GameState
  event: GameEvent
  choice: Choice
  resultText: string
}

export function applyChoice(
  state: GameState,
  event: GameEvent,
  choice: Choice,
  castNames: Record<string, string> = {},
): GameState {
  if (choice.requires && !matchesCondition(state, event, choice.requires)) {
    throw new Error(`Choice "${choice.id}" is not available`)
  }
  if ((choice.cost ?? 0) > state.budget) {
    throw new Error(`Choice "${choice.id}" costs ${choice.cost} budget`)
  }

  state.budget -= choice.cost ?? 0
  for (const effect of choice.effects) {
    applyEffect(state, event, effect)
  }

  if (choice.recommendedBy) {
    const targetName = castNames[choice.recommendedBy] ?? choice.recommendedBy
    const target = resolveEffectTarget(state, event, targetName)
    if (target) {
      state.teammates[target].strain = Math.max(
        0,
        state.teammates[target].strain - 5,
      )
    }
  }

  state.causes.push({
    month: state.month,
    eventId: event.id,
    choiceId: choice.id,
    cause: choice.cause,
    score: choice.effects.reduce((score, effect) => score + (effect.type === 'end' ? 0 : 5), 0),
  })
  return state
}
