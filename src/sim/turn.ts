import { ruleFacts } from '../content/facts'
import type { GameEvent } from '../content/schema'
import { balance } from './balance'
import { teammateIds } from './cast'
import { availableChoiceIds, availableConversations, nextEvent } from './director'
import { applyChoice } from './effects'
import { addStrain, addStress, checkLimitBeforeReview, checkStressLimit, clamp, isActiveMonth, isInTraining } from './rules'
import type { GameState } from './state'

/** Choice IDs by event ID. For the monthly conversation, include only the one to hold. */
export type ChoiceSelections = Record<string, string>

/** Makes decisions as the month unfolds. Balance bots use this form. */
export interface Decider {
  choose: (event: GameEvent, choiceIds: string[], state: GameState) => string | undefined
  /** Returns the ID of the conversation to hold. */
  converse: (conversations: GameEvent[], state: GameState) => string | undefined
}

function fromSelections(selections: ChoiceSelections): Decider {
  return {
    choose: (event) => selections[event.id],
    converse: (conversations) => {
      const picked = conversations.filter((event) => selections[event.id] !== undefined)
      return picked.length === 1 ? picked[0].id : undefined
    },
  }
}

function decide(state: GameState, event: GameEvent, decider: Decider): void {
  const choiceId = decider.choose(event, availableChoiceIds(state, event), state)
  if (!choiceId) throw new Error(`No choice made for event "${event.id}" in month ${state.month}`)
  const choice = event.choices.find((candidate) => candidate.id === choiceId)
  if (!choice) throw new Error(`Unknown choice "${choiceId}" for event "${event.id}"`)
  applyChoice(state, event, choice)
}

/** Play the rest of this month's events, then hold one conversation. */
export function playMonth(
  state: GameState,
  events: GameEvent[],
  decisions: Decider | ChoiceSelections,
): GameState {
  const decider = typeof decisions.choose === 'function' ? decisions as Decider : fromSelections(decisions as ChoiceSelections)

  for (let event = nextEvent(state, events); event; event = nextEvent(state, events)) {
    checkLimitBeforeReview(state, event)
    if (state.ended) return state
    decide(state, event, decider)
  }

  const conversations = availableConversations(state, events)
  if (conversations.length > 0) {
    const pickedId = decider.converse(conversations, state)
    const picked = conversations.find((event) => event.id === pickedId)
    if (!picked) throw new Error(`Choose exactly one conversation in month ${state.month}`)
    decide(state, picked, decider)
  }
  return state
}

function applyMonthlyStrain(state: GameState): void {
  const lead = state.roles.incidentLead
  const { monthly } = balance
  const hasDeputy = Boolean(state.facts[ruleFacts.deputyFunded]) && state.month >= monthly.deputyFromMonth
  addStrain(state, lead, hasDeputy ? monthly.leadStrainWithDeputy : monthly.leadStrain)

  const juniorTrained = Boolean(state.facts[`${state.roles.junior}.${ruleFacts.trained}`])
  if (juniorTrained && state.month >= monthly.trainedJuniorFromMonth) {
    addStrain(state, lead, -monthly.trainedJuniorRelief)
  }
}

export function applyQuietMonth(state: GameState): void {
  if (!state.busy.player) addStress(state, -balance.quietMonthStress)
  for (const id of teammateIds) {
    if (!state.busy.teammates[id]) addStrain(state, id, -balance.quietMonthStrain)
  }
}

function finishTraining(state: GameState): void {
  for (const id of teammateIds) {
    if (!isInTraining(state, id)) continue
    delete state.facts[`${id}.${ruleFacts.inTraining}`]
    state.facts[`${id}.${ruleFacts.trained}`] = true
    const { skill } = state.teammates[id]
    skill.response = clamp(skill.response + balance.training.response, 0, 5)
  }
}

export function processScheduledFacts(state: GameState): void {
  for (const item of state.scheduled) {
    if (item.dueMonth <= state.month) state.facts[item.fact] = true
  }
  state.scheduled = state.scheduled.filter((item) => item.dueMonth > state.month)
}

/** A resignation is raised once: a lead who took a deal stays. */
function checkResignation(state: GameState): void {
  const lead = state.roles.incidentLead
  const mate = state.teammates[lead]
  const rule = balance.resignation
  if (mate.left || state.facts[`${lead}.${ruleFacts.resigning}`]) return
  mate.nearBreakingMonths = mate.strain >= rule.nearBreakingStrain ? mate.nearBreakingMonths + 1 : 0
  const estranged = mate.trust <= rule.brokenTrust && mate.strain >= rule.brokenTrustStrain
  if (mate.nearBreakingMonths >= rule.nearBreakingMonths || estranged) {
    state.facts[`${lead}.${ruleFacts.resigning}`] = true
  }
}

/** Raises a resignation for the month end. The incident lead has their own rule: see checkResignation. */
function checkQuitting(state: GameState): void {
  const { quit, departureTrust } = balance
  for (const id of teammateIds) {
    const mate = state.teammates[id]
    if (id === state.roles.incidentLead || mate.left) continue
    mate.nearBreakingMonths = mate.strain >= quit.nearBreakingStrain ? mate.nearBreakingMonths + 1 : 0
    const estranged = mate.trust <= departureTrust && mate.strain >= quit.brokenTrustStrain
    mate.estrangedMonths = estranged ? mate.estrangedMonths + 1 : 0
    if (mate.nearBreakingMonths >= quit.nearBreakingMonths || mate.estrangedMonths >= quit.brokenTrustMonths) {
      state.facts[`${id}.${ruleFacts.resigning}`] = true
    }
  }
}

/** Apply month-end changes. A resignation raised here is answered before the next month starts. */
export function closeMonth(state: GameState): void {
  if (state.ended || state.closing) return
  state.closing = true
  if (isActiveMonth(state.month)) {
    applyMonthlyStrain(state)
    applyQuietMonth(state)
  }
  checkStressLimit(state)
  if (state.ended) return
  finishTraining(state)
  checkQuitting(state)
  checkResignation(state)
}

/** Close the month if that hasn't happened yet, then move to the next one. */
export function advanceMonth(state: GameState): void {
  if (state.ended) return
  closeMonth(state)
  if (state.ended) return
  state.closing = false
  state.busy = { player: false, teammates: {} }
  if (state.month < 6) state.month += 1
  processScheduledFacts(state)
  for (const mate of Object.values(state.teammates)) {
    mate.startTrust = mate.trust
    mate.startLeft = mate.left
  }
}

/** Play from the current month to the end of month 6, or until the game ends. */
export function playSixMonths(
  state: GameState,
  events: GameEvent[],
  decisions: Decider | Record<number, ChoiceSelections>,
): GameState {
  const isDecider = 'choose' in decisions
  while (!state.ended) {
    playMonth(state, events, isDecider ? decisions as Decider : (decisions as Record<number, ChoiceSelections>)[state.month] ?? {})
    if (state.month >= 6) break
    closeMonth(state)
    // Only a resignation can be waiting now.
    playMonth(state, events, isDecider ? decisions as Decider : (decisions as Record<number, ChoiceSelections>)[state.month] ?? {})
    advanceMonth(state)
  }
  return state
}
