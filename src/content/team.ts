export const teammates = {
  steve: {
    id: 'steve',
    name: 'Steve',
    pronouns: { subject: 'he', object: 'him', possessive: 'his' },
  },
  nadia: {
    id: 'nadia',
    name: 'Nadia',
    pronouns: { subject: 'she', object: 'her', possessive: 'her' },
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas',
    pronouns: { subject: 'he', object: 'him', possessive: 'his' },
  },
} as const

export type TeammateId = keyof typeof teammates

export type PronounForm = keyof (typeof teammates)[TeammateId]['pronouns']

// Text tokens such as {lead.subject}. A capitalised form ({lead.Subject}) starts a sentence.
export const pronounForms: readonly PronounForm[] = ['subject', 'object', 'possessive']

export type FixedRole = 'incidentLead' | 'partnerLead' | 'junior'

// Who fills each fixed role. Roles such as mostStrained are worked out from the game state.
export const roleCast: Record<FixedRole, TeammateId> = {
  incidentLead: 'steve',
  partnerLead: 'nadia',
  junior: 'tomas',
}
