export interface FactDefinition {
  id: string
  description: string
  values: readonly string[]
}

export const facts = {
  briefing_complete: {
    id: 'briefing_complete',
    description: 'The first briefing has been completed.',
    values: ['false', 'true'],
  },
  leave_cancelled: {
    id: 'leave_cancelled',
    description: 'A teammate cancelled leave after a junior was assigned away.',
    values: ['false', 'true'],
  },
} satisfies Record<string, FactDefinition>

export type FactId = keyof typeof facts

// Facts the rules in src/sim read directly. Register each one in `facts` above
// when the first event sets it. inTraining and trained are stored per teammate.
export const ruleFacts = {
  deputyFunded: 'deputy_funded',
  inTraining: 'in_training',
  trained: 'trained',
} as const
