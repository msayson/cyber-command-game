import type { GameEvent } from '../content/schema'
import { balance } from './balance'
import { castEvent, castTeammate } from './cast'
import { isActiveMonth, isInTraining, matchesCondition } from './rules'
import { seededRandom, splitSeed, type GameState } from './state'

// What has been played is read from the cause log, so a saved game resumes mid-month.

export function eventQualifies(state: GameState, event: GameEvent): boolean {
  return matchesCondition(state, castEvent(state, event), event.when)
}

export interface ChoiceOffer {
  id: string
  /** Budget points the choice can cost. */
  cost: number
  /** Unaffordable means only the budget is missing, tired only the energy. Locked means something else is. */
  status: 'available' | 'unaffordable' | 'tired' | 'locked'
}

/** Every choice in the event, with its price and whether the player can take it. */
export function choiceOffers(state: GameState, event: GameEvent): ChoiceOffer[] {
  const cast = castEvent(state, event)
  return event.choices.map(({ id, cost = 0, requires }) => {
    // A choice that spends only if it succeeds asks for the budget in `requires` instead of `cost`.
    const { value, ...others } = requires ?? {}
    const price = Math.max(cost, value?.name === 'budget' && value.above !== undefined ? value.above + 1 : 0)
    // Budget and stress are shown to the player, so those choices stay in view and say why.
    const shown = value?.name === 'budget' || value?.name === 'stress'
    const unlocked = matchesCondition(state, cast, shown ? others : requires ?? {})
    const tired = value?.name === 'stress' && !matchesCondition(state, cast, { value })
    const affordable = cost <= state.budget && matchesCondition(state, cast, requires ?? {})
    return { id, cost: price, status: !unlocked ? 'locked' : tired ? 'tired' : affordable ? 'available' : 'unaffordable' }
  })
}

export function availableChoiceIds(state: GameState, event: GameEvent): string[] {
  return choiceOffers(state, event).filter((offer) => offer.status === 'available').map((offer) => offer.id)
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
  if (state.closing) {
    return events.find((event) =>
      event.handler === 'resignation'
      && !state.causes.some((cause) => cause.eventId === event.id)
      && eventQualifies(state, event))
  }
  const story = events.find((event) =>
    event.kind === 'story'
    && !state.causes.some((cause) => cause.eventId === event.id)
    && eventQualifies(state, event),
  )
  return story ?? choosePoolEvent(state, events)
}

/** The conversations the player can pick from this month. Empty once one has been held. */
export function availableConversations(state: GameState, events: GameEvent[]): GameEvent[] {
  if (state.ended || state.closing || !isActiveMonth(state.month)) return []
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
