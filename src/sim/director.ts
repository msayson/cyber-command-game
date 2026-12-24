import type { GameEvent } from '../content/schema'
import type { GameState } from './state'
import { splitSeed, seededRandom } from './state'

export function eventQualifies(state: GameState, event: GameEvent): boolean {
  const [start, end = start] = event.when.month
  if (state.month < start || state.month > end) return false
  for (const fact of event.when.facts ?? []) {
    if (!state.facts[fact]) return false
  }
  for (const fact of event.when.notFacts ?? []) {
    if (state.facts[fact]) return false
  }
  return true
}

export function availableChoiceIds(state: GameState, event: GameEvent): string[] {
  return event.choices
    .filter((choice) => (choice.cost ?? 0) <= state.budget)
    .map((choice) => choice.id)
}

export function choosePoolEvents(
  state: GameState,
  events: GameEvent[],
  count = 1,
): GameEvent[] {
  const poolSeed = splitSeed(state.seed, 0xb007)
  const random = seededRandom(poolSeed + state.month * 997)
  const candidates = events.filter((event) =>
    event.kind === 'pool'
    && eventQualifies(state, event)
    && !state.facts[`cooldown.${event.id}.${state.month}`],
  )
  const chosen: GameEvent[] = []

  while (chosen.length < count && candidates.length > 0) {
    const totalWeight = candidates.reduce((sum, event) => sum + (event.weight ?? 1), 0)
    let draw = random() * totalWeight
    let selectedIndex = candidates.length - 1
    for (let index = 0; index < candidates.length; index += 1) {
      draw -= candidates[index].weight ?? 1
      if (draw <= 0) {
        selectedIndex = index
        break
      }
    }
    const [selected] = candidates.splice(selectedIndex, 1)
    chosen.push(selected)
  }
  return chosen
}

export function getMonthEvents(state: GameState, events: GameEvent[]): GameEvent[] {
  const stories = events.filter((event) => event.kind === 'story' && eventQualifies(state, event))
  const conversations = events.filter((event) =>
    event.kind === 'conversation' && eventQualifies(state, event),
  )
  const pools = choosePoolEvents(state, events, 1)
  return [...stories, ...conversations, ...pools].filter(
    (event, index, all) => all.findIndex((candidate) => candidate.id === event.id) === index,
  )
}
