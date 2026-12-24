import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'hospital-ransomware-example',
  status: 'draft',
  kind: 'story',
  title: 'A hospital needs a response',
  when: { month: [1, 1] },
  cast: { lead: 'incidentLead' },
  text: '{lead} is ready, but the first incident needs a clear owner.',
  choices: [
    {
      id: 'let-lead',
      label: 'Let {lead} lead',
      tradeoff: 'A fast response, but {lead} carries the pressure.',
      result: '{lead} takes charge of the first response.',
      cause: 'You asked {lead} to carry the first incident.',
      effects: [
        { type: 'strain', who: 'lead', size: 'medium' },
        { type: 'remember', fact: 'lead.leave_cancelled' },
      ],
    },
    {
      id: 'take-over',
      label: 'Take over',
      tradeoff: 'You absorb the pressure, but {lead} loses confidence.',
      result: 'You direct the response yourself.',
      cause: 'You took the first incident away from {lead}.',
      effects: [
        { type: 'stress', size: 'medium' },
        { type: 'trust', who: 'lead', size: '-small' },
      ],
    },
  ],
})
