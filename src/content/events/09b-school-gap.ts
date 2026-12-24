import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'gap-hit-schools',
  status: 'draft',
  kind: 'story',
  title: 'Your gap gets hit',
  when: { month: [5, 5], facts: ['deputy_funded', 'hospitals_funded'] },
  cast: { lead: 'incidentLead' },
  text: 'The attack lands on the schools, the program you did not fund.',
  choices: [
    {
      id: 'handle-in-house',
      label: '{lead} handles it',
      tradeoff: 'Free. {lead} takes another hit and the sector suffers.',
      result: '{lead} gets through it, barely.',
      cause: 'The unfunded school gap was hit and {lead} covered it.',
      effects: [
        { type: 'strain', who: 'lead', size: 'medium' },
        { type: 'busy', who: 'lead' },
        { type: 'security', sector: 'schools', amount: -1 },
        { type: 'publicTrust', size: '-small' },
      ],
    },
    {
      id: 'outside-help',
      label: 'Pay for outside help',
      tradeoff: 'Costs budget. {lead} stays clear.',
      result: 'A contractor team closes it and hardens the sector.',
      cause: 'You paid for outside help when the school gap was hit.',
      cost: 3,
      effects: [
        { type: 'security', sector: 'schools', amount: 1 },
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
