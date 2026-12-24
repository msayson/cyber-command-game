import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'budget-cut',
  status: 'draft',
  kind: 'pool',
  title: 'A budget cut arrives',
  when: { month: [2, 5] },
  cast: { partner: 'partnerLead', junior: 'junior' },
  text: 'The treasury claws back money mid-year.',
  choices: [
    {
      id: 'absorb',
      label: 'Take it from reserves',
      tradeoff: 'Services hold. You have less to spend later.',
      result: 'The reserve shrinks.',
      cause: 'You absorbed a budget cut from reserves.',
      effects: [
        { type: 'budget', amount: -2 },
      ],
    },
    {
      id: 'cut-outreach',
      label: 'Cut partner outreach too',
      tradeoff: 'You keep more money. Partners notice.',
      result: '{partner} cancels a round of visits.',
      cause: 'You cut partner outreach to save money.',
      effects: [
        { type: 'budget', amount: -1 },
        { type: 'publicTrust', size: '-small' },
        { type: 'trust', who: 'partner', size: '-small' },
      ],
    },
  ],
})
