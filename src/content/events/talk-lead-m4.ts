import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-lead-month-4',
  status: 'draft',
  kind: 'conversation',
  title: 'After the breach',
  when: { month: [4, 4] },
  cast: { lead: 'incidentLead' },
  with: 'lead',
  text: '{lead} is rewriting a runbook nobody asked for.',
  choices: [
    {
      id: 'ask-load',
      label: 'Ask about the workload',
      tradeoff: 'It shapes how the month feels.',
      result: '"It is fine," says {lead}.',
      cause: 'You asked {lead} about the workload in month 4.',
      effects: [
        { type: 'stress', size: 'small' },
      ],
    },
    {
      id: 'talk-shop',
      label: 'Talk shop',
      tradeoff: 'It shapes how the month feels.',
      result: '{lead} relaxes a little.',
      cause: 'You talked shop with {lead} in month 4.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
