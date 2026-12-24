import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-partner-month-3',
  status: 'draft',
  kind: 'conversation',
  title: 'What schools think',
  when: { month: [3, 3] },
  cast: { partner: 'partnerLead' },
  with: 'partner',
  text: '{partner} has notes from a tense school board.',
  choices: [
    {
      id: 'hear-it',
      label: 'Ask for the unvarnished version',
      tradeoff: 'It shapes how the month feels.',
      result: '{partner} gives it to you straight.',
      cause: 'You asked {partner} for the truth in month 3.',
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
      cause: 'You planned outreach with {partner} in month 3.',
      effects: [
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
