import { ruleFacts } from '../../content/facts'
import type { Choice } from '../../content/schema'
import { balance } from '../balance'
import { teammateIds } from '../cast'
import type { GameState } from '../state'

/** Decides who leaves once the player has responded to a resignation. */
export function resolveResignation(state: GameState, choice: Choice): void {
  // Investigating is not a response yet: the player chooses again.
  if (choice.id === 'investigate') return

  const lead = state.roles.incidentLead
  if (!state.facts[`${lead}.${ruleFacts.staying}`]) state.teammates[lead].left = true
  for (const id of teammateIds) {
    if (state.teammates[id].trust <= balance.departureTrust) state.teammates[id].left = true
  }
}
