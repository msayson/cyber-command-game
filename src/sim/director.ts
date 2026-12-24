import type { GameEvent } from '../content/schema'
import { balance } from './balance'
import { castEvent, castTeammate } from './cast'
import { isActiveMonth, isInTraining, matchesCondition } from './rules'
import { seededRandom, splitSeed, type GameState } from './state'

// What has been played is read from the cause log, so a saved game resumes mid-month.

export function eventQualifies(state: GameState, event: GameEvent): boolean {
  return matchesCondition(state, castEvent(state, event), event.when)
}

export function availableChoiceIds(state: GameState, event: GameEvent): string[] {
  const cast = castEvent(state, event)
  return event.choices
    .filter((choice) => (choice.cost ?? 0) <= state.budget)
    .filter((choice) => !choice.requires || matchesCondition(state, cast, choice.requires))
    .map((choice) => choice.id)
}

/** With `cooldown: n`, an event stays away for n months. Without one, it plays once per game. */
function isCoolingDown(state: GameState, event: GameEvent): boolean {
  const last = state.causes.findLast((cause) => cause.eventId === event.id)
  if (!last) return false
  return event.cooldown === undefined || state.month - last.month <= event.cooldown
}

/** This month's pool event, if the seed gives one. Spreads the game's quota over the active months. */
export function choosePoolEvent(state: GameState, events: GameEvent[]): GameEvent | undefined {
  if (!isActiveMonth(state.month)) return undefined
  const pools = events.filter((event) => event.kind === 'pool')
  const played = state.causes.filter((cause) => pools.some((event) => event.id === cause.eventId))
  if (played.some((cause) => cause.month === state.month)) return undefined

  const random = seededRandom(splitSeed(state.seed, 0xb007) + state.month * 997)
  const needed = balance.poolEventsPerGame - played.length
  const monthsLeft = balance.activeMonths.last - state.month + 1
  if (random() >= needed / monthsLeft) return undefined

  const candidates = pools.filter((event) => !isCoolingDown(state, event) && eventQualifies(state, event))
  let draw = random() * candidates.reduce((sum, event) => sum + (event.weight ?? 1), 0)
  for (const event of candidates) {
    draw -= event.weight ?? 1
    if (draw < 0) return event
  }
  return candidates.at(-1)
}

/** The next story or pool event this month. Call again after each choice: choices can unlock events. */
export function nextEvent(state: GameState, events: GameEvent[]): GameEvent | undefined {
  if (state.ended) return undefined
  const story = events.find((event) =>
    event.kind === 'story'
    && !state.causes.some((cause) => cause.eventId === event.id)
    && eventQualifies(state, event),
  )
  return story ?? choosePoolEvent(state, events)
}

/** The conversations the player can pick from this month. Empty once one has been held. */
export function availableConversations(state: GameState, events: GameEvent[]): GameEvent[] {
  if (state.ended || !isActiveMonth(state.month)) return []
  const conversations = events.filter((event) => event.kind === 'conversation')
  const held = state.causes.some((cause) =>
    cause.month === state.month && conversations.some((event) => event.id === cause.eventId),
  )
  if (held) return []
  return conversations.filter((event) => {
    const partner = castTeammate(castEvent(state, event), event.with ?? '')
    return !state.teammates[partner].left && !isInTraining(state, partner) && eventQualifies(state, event)
  })
}
