import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-partner-month-2',
  status: 'draft',
  kind: 'conversation',
  title: 'Partner read-out',
  when: { month: [2, 2] },
  cast: { partner: 'partnerLead' },
  with: 'partner',
  text: '{partner} has been hearing from the hospitals.',
  choices: [
    {
      id: 'hear-it',
      label: 'Ask for the unvarnished version',
      tradeoff: 'It shapes how the month feels.',
      result: '{partner} gives it to you straight.',
      cause: 'You asked {partner} for the truth in month 2.',
      effects: [
        { type: 'stress', size: 'small' },
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'plan-outreach',
      label: 'Plan the next visit together',
      tradeoff: 'It shapes how the month feels.',
      result: '{partner} sketches a round of calls.',
      cause: 'You planned outreach with {partner} in month 2.',
      effects: [
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
