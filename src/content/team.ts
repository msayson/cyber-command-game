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

export const roleCast = {
  incidentLead: 'steve',
  partnerLead: 'nadia',
  junior: 'tomas',
  mostStrained: 'steve',
  leastTrusted: 'steve',
  weakestSector: 'hospitals',
} as const

export type TeammateId = keyof typeof teammates
