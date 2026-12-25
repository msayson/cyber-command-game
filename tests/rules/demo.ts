import { events } from '../../src/content'
import type { FixedRole, TeammateId } from '../../src/content/team'
import { createInitialState, playSixMonths, type Decider, type GameState } from '../../src/sim'

type Who = 'lead' | 'partner' | 'junior'

/** Choice IDs by event ID. Anything left out gets the first choice on offer. */
export interface Plan {
  picks?: Record<string, string>
  talk?: (month: number) => Who
  seed?: number
  roles?: Record<FixedRole, TeammateId>
  budget?: number
  setup?: (state: GameState) => void
  content?: typeof events
}

export function deciderFor({ picks = {}, talk = () => 'partner' }: Plan): Decider {
  return {
    // A pick the player can't afford falls back to the first choice on offer.
    choose: (item, choiceIds) => {
      const pick = picks[item.id]
      if (pick && !item.choices.some((option) => option.id === pick)) throw new Error(`No choice "${pick}" in "${item.id}"`)
      return pick && choiceIds.includes(pick) ? pick : choiceIds[0]
    },
    converse: (conversations, state) => {
      const who = talk(state.month)
      return (conversations.find((item) => item.with === who) ?? conversations[0]).id
    },
  }
}

export function play({ picks = {}, talk = () => 'partner', seed = 1, roles, budget, setup, content = events }: Plan = {}) {
  const state = createInitialState(seed, '1.0.0', roles)
  if (budget !== undefined) state.budget = budget
  setup?.(state)
  const offered = new Map<string, string[]>()
  const decider = deciderFor({ picks, talk })
  const choose = decider.choose
  decider.choose = (item, choiceIds, current) => {
    offered.set(item.id, choiceIds)
    return choose(item, choiceIds, current)
  }
  playSixMonths(state, content, decider)
  const played = state.causes.map((cause) => cause.eventId)
  return { state, played, offered }
}

/** Every call goes against the incident lead, with no deputy. */
export const worstCalls: Plan = {
  picks: {
    'hospital-ransomware': 'lead-leads',
    'fund-two-of-three': 'hospitals-schools',
    'hospital-pushback': 'compromise',
    'train-junior': 'train',
    'leave-cancelled': 'accept',
    'benefits-breach': 'lead-leads',
    'press-asks': 'name-lead',
    'gap-hit-deputy': 'handle-in-house',
  },
  talk: () => 'partner',
}

export const bestCalls: Plan = {
  picks: {
    'hospital-ransomware': 'coordinate-team',
    'fund-two-of-three': 'hospitals-schools',
    'hospital-pushback': 'compromise',
    'train-junior': 'keep-working',
    'benefits-breach': 'both-lead',
    'press-asks': 'take-blame',
    'gap-hit-deputy': 'outside-help',
  },
  talk: () => 'lead',
}

/** Loses public trust and leaves a sector exposed. */
export const firingCalls: Plan = {
  picks: {
    'hospital-ransomware': 'take-over',
    'fund-two-of-three': 'schools-deputy',
    'train-junior': 'keep-working',
    'benefits-breach': 'junior-leads',
    'press-asks': 'defer',
    'gap-hit-hospitals': 'handle-in-house',
    'weakest-sector-turns': 'push-back',
    'budget-cut': 'cut-outreach',
  },
}

/** Earns confirmation: no lasting grudge, no one near breaking, and the public on side. */
export const confirmingCalls: Plan = {
  picks: {
    'hospital-ransomware': 'coordinate-team',
    'fund-two-of-three': 'schools-deputy',
    'train-junior': 'train',
    'leave-cancelled': 'accept',
    'supplier-outage': 'borrow-agency-cover',
    'gateway-flaw': 'leave-agencies',
    'open-door-agencies': 'team-nights',
    'benefits-breach': 'junior-leads',
    'press-asks': 'defer',
    'gap-hit-hospitals': 'outside-help',
    'weakest-sector-turns': 'apologize',
    'board-week': 'partner-writes',
    'budget-cut': 'absorb',
    'vendor-offer': 'decline',
  },
  talk: (month) => (month === 3 ? 'lead' : month === 5 ? 'junior' : 'partner'),
}
