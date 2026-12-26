import type { Choice, GameEvent } from '../content/schema'
import { balance } from './balance'
import { runHandler } from './handlers'
import { castEvent, castTeammate, renderText, type Cast } from './cast'
import { addStrain, applyConversation, applyEffect, effectScore, handleIncident, matchesCondition } from './rules'
import type { GameState } from './state'

export type ChoiceText = Pick<Choice, 'label' | 'tradeoff' | 'result' | 'cause'>

/** A choice's text for the current state: first matching variant, with names filled in. */
export function choiceText(state: GameState, choice: Choice, cast: Cast): ChoiceText {
  const variant = choice.variants?.find((item) => matchesCondition(state, cast, item.if))
  const text = (key: keyof ChoiceText) => renderText(variant?.[key] ?? choice[key], cast)
  return { label: text('label'), tradeoff: text('tradeoff'), result: text('result'), cause: text('cause') }
}

export const isDistracted = (state: GameState) => state.stress >= balance.stress.distractedAt

export function applyChoice(
  state: GameState,
  event: GameEvent,
  choice: Choice,
  cast: Cast = castEvent(state, event),
): GameState {
  if (choice.requires && !matchesCondition(state, cast, choice.requires)) {
    throw new Error(`Choice "${choice.id}" is not available`)
  }
  if ((choice.cost ?? 0) > state.budget) {
    throw new Error(`Choice "${choice.id}" costs ${choice.cost} budget`)
  }

  // Read the text first: effects can change which variant matches.
  const { cause } = choiceText(state, choice, cast)

  // Judged on how the player walked in, not on what this talk does to them.
  const distracted = isDistracted(state)

  const publicTrustBefore = state.publicTrust
  state.budget -= choice.cost ?? 0
  let score = 0
  for (const effect of choice.effects) {
    if (applyEffect(state, cast, effect)) score += effectScore(effect)
  }
  if (choice.recommendedBy) {
    addStrain(state, castTeammate(cast, choice.recommendedBy), -balance.recommendationStrain)
  }
  if (choice.handledBy) handleIncident(state, castTeammate(cast, choice.handledBy))
  if (event.kind === 'conversation') applyConversation(state, castTeammate(cast, event.with ?? ''), distracted)

  if (event.handler) runHandler(state, event, cast, choice)

  const publicTrust = state.publicTrust - publicTrustBefore
  state.causes.push({
    month: state.month, eventId: event.id, choiceId: choice.id, cause, cast, score, ...(publicTrust !== 0 && { publicTrust }),
  })
  return state
}
