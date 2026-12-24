import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-partner-month-4',
  status: 'draft',
  kind: 'conversation',
  title: 'Agency nerves',
  when: { month: [4, 4] },
  cast: { partner: 'partnerLead' },
  with: 'partner',
  text: '{partner} says the agencies are watching you closely.',
  choices: [
    {
      id: 'hear-it',
      label: 'Ask for the unvarnished version',
      tradeoff: 'It shapes how the month feels.',
      result: '{partner} gives it to you straight.',
      cause: 'You asked {partner} for the truth in month 4.',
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
      cause: 'You planned outreach with {partner} in month 4.',
      effects: [
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
