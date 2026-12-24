import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'gap-hit-hospitals',
  status: 'draft',
  kind: 'story',
  title: 'Your gap gets hit',
  when: { month: [5, 5], facts: ['deputy_funded', 'schools_funded'] },
  cast: { lead: 'incidentLead' },
  text: 'The attack lands on the hospitals, the program you did not fund.',
  choices: [
    {
      id: 'handle-in-house',
      label: '{lead} handles it',
      tradeoff: 'Free. {lead} takes another hit and the sector suffers.',
      result: '{lead} gets through it, barely.',
      cause: 'The unfunded hospital gap was hit and {lead} covered it.',
      effects: [
        { type: 'strain', who: 'lead', size: 'medium' },
        { type: 'busy', who: 'lead' },
        { type: 'security', sector: 'hospitals', amount: -1 },
        { type: 'publicTrust', size: '-small' },
      ],
    },
    {
      id: 'outside-help',
      label: 'Pay for outside help',
      tradeoff: 'Costs budget. {lead} stays clear.',
      result: 'A contractor team closes it and hardens the sector.',
      cause: 'You paid for outside help when the hospital gap was hit.',
      cost: 3,
      effects: [
        { type: 'security', sector: 'hospitals', amount: 1 },
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
