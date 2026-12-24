import { eventSchema, type Choice, type GameEvent } from '../../src/content/schema'

export function choice(id: string, effects: unknown[] = [], extra: object = {}): Choice {
  return {
    id,
    label: id,
    tradeoff: 'A trade-off.',
    result: 'A result.',
    cause: `You chose ${id}.`,
    effects: effects.length > 0 ? effects : [{ type: 'busy', who: 'player', if: { month: [1, 1] } }],
    ...extra,
  } as Choice
}

export function event(id: string, overrides: object = {}): GameEvent {
  return eventSchema.parse({
    id,
    status: 'draft',
    kind: 'story',
    title: id,
    when: { month: [1, 6] },
    cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
    text: 'A fixture.',
    choices: [choice('go')],
    ...overrides,
  })
}

export function talk(who: 'lead' | 'partner' | 'junior', months = [2, 5]): GameEvent {
  return event(`talk-${who}`, { kind: 'conversation', with: who, when: { month: months } })
}

export const talks = [talk('lead'), talk('partner'), talk('junior')]
