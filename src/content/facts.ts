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
  hospitals_funded: {
    id: 'hospitals_funded',
    description: 'Hospital backups were funded.',
    values: ['false', 'true'],
  },
  schools_funded: {
    id: 'schools_funded',
    description: 'School phishing defenses were funded.',
    values: ['false', 'true'],
  },
  deputy_funded: {
    id: 'deputy_funded',
    description: 'A deputy for the incident lead was funded.',
    values: ['false', 'true'],
  },
  in_training: {
    id: 'in_training',
    description: 'A teammate is away training this month.',
    values: ['false', 'true'],
  },
  trained: {
    id: 'trained',
    description: 'A teammate has finished training.',
    values: ['false', 'true'],
  },
  led_breach: {
    id: 'led_breach',
    description: 'A junior led the benefits breach response.',
    values: ['false', 'true'],
  },
  hospitals_left_open: {
    id: 'hospitals_left_open',
    description: 'Hospitals were left to fix the exploited gateway alone.',
    values: ['false', 'true'],
  },
  schools_left_open: {
    id: 'schools_left_open',
    description: 'Schools were left to fix the exploited gateway alone.',
    values: ['false', 'true'],
  },
  agencies_left_open: {
    id: 'agencies_left_open',
    description: 'Agencies were left to fix the exploited gateway alone.',
    values: ['false', 'true'],
  },
  resigning: {
    id: 'resigning',
    description: 'The incident lead is resigning.',
    values: ['false', 'true'],
  },
  investigated: {
    id: 'investigated',
    description: 'The player looked into why a teammate is resigning.',
    values: ['false', 'true'],
  },
  staying: {
    id: 'staying',
    description: 'A resigning teammate accepted a deal to stay.',
    values: ['false', 'true'],
  },
  quit: {
    id: 'quit',
    description: 'A teammate quit, worn out or no longer trusting the player.',
    values: ['false', 'true'],
  },
} satisfies Record<string, FactDefinition>

export type FactId = keyof typeof facts

// Facts the rules in src/sim use directly. All but deputyFunded are stored per teammate.
export const ruleFacts = {
  deputyFunded: 'deputy_funded',
  inTraining: 'in_training',
  trained: 'trained',
  resigning: 'resigning',
  staying: 'staying',
  quit: 'quit',
} as const

// Facts the rules set themselves, so no event has to.
export const ruleSetFacts = [ruleFacts.trained, ruleFacts.resigning, ruleFacts.quit] as const
