import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-lead-month-2',
  status: 'draft',
  kind: 'conversation',
  title: 'Late at the desk',
  when: { month: [2, 2] },
  cast: { lead: 'incidentLead', partner: 'partnerLead' },
  with: 'lead',
  text: '{lead} is still here after everyone has left.',
  choices: [
    {
      id: 'ask-load',
      label: 'Ask about the workload',
      tradeoff: 'It weighs on you. The team sees you ask.',
      result: '"It is fine," says {lead}. {partner} is glad somebody asked.',
      cause: 'You asked {lead} about the workload in month 2.',
      effects: [
        { type: 'stress', size: 'small' },
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'talk-shop',
      label: 'Talk shop',
      tradeoff: 'Easier on you both. Nothing gets said.',
      result: '{lead} relaxes a little.',
      cause: 'You talked shop with {lead} in month 2.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
