import type { GameEvent } from '../src/content/schema'
import {
  advanceMonth,
  applyChoice,
  availableChoiceIds,
  sectorIds,
  seededRandom,
  splitSeed,
  teammateIds,
  type Decider,
  type GameState,
} from '../src/sim'

export const strategies = ['random', 'cautious', 'overwork-lead', 'protect-lead', 'protect-team', 'neglect-people'] as const
export type Strategy = (typeof strategies)[number]

/** How much a strategy likes the state a choice leads to. Higher is better. */
const scores: Record<Exclude<Strategy, 'random'>, (state: GameState) => number> = {
  // Keeps money back, avoids public damage and stays calm.
  cautious: (state) => state.budget * 10 + state.publicTrust - state.stress
    + sectorIds.reduce((sum, id) => sum + state.sectors[id].level * 15, 0),
  'overwork-lead': (state) => state.teammates[state.roles.incidentLead].strain * 10 + state.budget,
  'protect-lead': (state) => {
    const lead = state.teammates[state.roles.incidentLead]
    return lead.trust - lead.strain + (state.facts.deputy_funded ? 30 : 0)
  },
  // Looks after the whole team while still minding the public.
  'protect-team': (state) => state.publicTrust + teammateIds.reduce((sum, id) => {
    const { trust, strain, left } = state.teammates[id]
    return sum + (left ? -200 : trust - strain)
  }, state.facts.deputy_funded ? 30 : 0),
  'neglect-people': (state) => teammateIds.reduce(
    (sum, id) => sum + state.teammates[id].strain - state.teammates[id].trust, state.stress),
}

/** The state after taking a choice and finishing the month, leaving the real game untouched. */
export function preview(state: GameState, event: GameEvent, choiceId: string): GameState {
  const copy = structuredClone(state)
  applyChoice(copy, event, event.choices.find((choice) => choice.id === choiceId)!)
  if (copy.month < 6) advanceMonth(copy)
  return copy
}

/** A player with one fixed habit. Ties, and every random call, come from the seed. */
export function bot(strategy: Strategy, seed: number): Decider {
  const random = seededRandom(splitSeed(seed, 0xb07))
  const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)]
  const best = <T>(items: T[], value: (item: T) => number) => {
    const values = items.map(value)
    const top = Math.max(...values)
    return pick(items.filter((_, index) => values[index] === top))
  }

  if (strategy === 'random') {
    return { choose: (_, choiceIds) => pick(choiceIds), converse: (conversations) => pick(conversations).id }
  }
  const score = scores[strategy]
  return {
    choose: (event, choiceIds, state) => best(choiceIds, (id) => score(preview(state, event, id))),
    converse: (conversations, state) => best(conversations, (event) =>
      Math.max(...availableChoiceIds(state, event).map((id) => score(preview(state, event, id))))).id,
  }
}
