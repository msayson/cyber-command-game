import { ruleFacts } from '../../content/facts'
import type { Choice, GameEvent } from '../../content/schema'
import { balance } from '../balance'
import { castTeammate, teammateIds, type Cast } from '../cast'
import { holdTrustAfterDeparture } from '../rules'
import type { GameState } from '../state'

/** Decides who leaves once the player has responded to a resignation. */
export function resolveResignation(state: GameState, event: GameEvent, cast: Cast, choice: Choice): void {
  // Investigating is not a response yet: the player chooses again.
  if (choice.id === 'investigate') return

  // The scene's first required fact names who is going: "lead.resigning".
  const leaver = castTeammate(cast, event.when.facts![0].split('.')[0])
  const lead = state.roles.incidentLead
  // The lead's going can drive others out. They say so in scenes of their own.
  if (leaver === lead) {
    for (const id of teammateIds) {
      const mate = state.teammates[id]
      if (id !== lead && !mate.left && mate.trust <= balance.departureTrust) {
        state.facts[`${id}.${ruleFacts.resigning}`] = true
      }
    }
  }
  if (!state.facts[`${leaver}.${ruleFacts.staying}`]) {
    state.teammates[leaver].left = true
    // The fact lets later events be worded without them.
    state.facts[`${leaver}.${ruleFacts.quit}`] = true
  }
  holdTrustAfterDeparture(state)
  // Nobody left to run the office with.
  if (teammateIds.every((id) => state.teammates[id].left)) {
    state.ended = true
    state.ending = 'teamGone'
  }
}
