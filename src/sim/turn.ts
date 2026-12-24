import type { GameEvent } from '../content/schema'
import type { TeammateId } from '../content/team'
import { balance } from './balance'
import { getMonthEvents } from './director'
import { applyChoice } from './effects'
import { clamp } from './rules'
import type { GameState } from './state'

export type ChoiceSelections = Record<string, string>

export function applyConversation(
  state: GameState,
  chosen: TeammateId,
): void {
  for (const id of ['steve', 'nadia', 'tomas'] as const) {
    if (id === chosen) {
      state.teammates[id].strain = clamp(state.teammates[id].strain - balance.conversation.chosenStrain)
      state.teammates[id].trust = clamp(state.teammates[id].trust + balance.conversation.chosenTrust)
    } else {
      state.teammates[id].trust = clamp(state.teammates[id].trust + balance.conversation.passedTrust)
    }
  }
}

export function processScheduledFacts(state: GameState): void {
  for (const scheduled of state.scheduled.filter((item) => item.dueMonth <= state.month)) {
    state.facts[scheduled.fact] = true
  }
  state.scheduled = state.scheduled.filter((item) => item.dueMonth > state.month)
}

export function applyQuietMonth(state: GameState): void {
  if (!state.busy.player) {
    state.stress = clamp(state.stress - balance.quietMonthStress)
  }
  for (const id of ['steve', 'nadia', 'tomas'] as const) {
    if (!state.busy.teammates[id]) {
      state.teammates[id].strain = clamp(state.teammates[id].strain - balance.quietMonthStrain)
    }
  }
  state.busy = { player: false, teammates: {} }
  for (const id of ['steve', 'nadia', 'tomas'] as const) {
    state.teammates[id].busy = false
  }
}

export function advanceMonth(state: GameState): void {
  processScheduledFacts(state)
  applyQuietMonth(state)
  if (state.month < 6) state.month += 1
}

export function playMonth(
  state: GameState,
  events: GameEvent[],
  selections: ChoiceSelections,
): GameState {
  const monthEvents = getMonthEvents(state, events)
  for (const event of monthEvents) {
    const choiceId = selections[event.id]
    if (!choiceId) continue
    const choice = event.choices.find((candidate) => candidate.id === choiceId)
    if (!choice) throw new Error(`Unknown choice "${choiceId}" for event "${event.id}"`)
    applyChoice(state, event, choice)
  }
  return state
}

export function playSixMonths(
  state: GameState,
  events: GameEvent[],
  selections: Record<number, ChoiceSelections>,
): GameState {
  for (let month = 1; month <= 6; month += 1) {
    if (state.month !== month) state.month = month
    playMonth(state, events, selections[month] ?? {})
    advanceMonth(state)
  }
  state.month = 6
  return state
}
