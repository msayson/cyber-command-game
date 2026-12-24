import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'weakest-sector-turns',
  status: 'draft',
  kind: 'story',
  title: 'Your weakest sector turns on you',
  when: { month: [6, 6], notFacts: ['lead.resigning'] },
  cast: { lead: 'incidentLead', target: 'weakestSector' },
  text: '{lead} is still here. Leaders of the {sector} say you neglected them, and they are saying it publicly.',
  choices: [
    {
      id: 'apologize',
      label: 'Apologize',
      tradeoff: 'Humble. It costs you some nerve.',
      result: 'The criticism softens.',
      cause: 'You apologized to the sector you had neglected.',
      effects: [
        { type: 'publicTrust', size: 'small' },
        { type: 'stress', size: 'small' },
      ],
    },
    {
      id: 'bargain',
      label: 'Bargain with a late program',
      tradeoff: 'Costs 1 budget. The sector gets safer.',
      result: 'A small program buys a truce.',
      cause: 'You bought a late truce with your weakest sector.',
      cost: 1,
      requires: { sectors: [{ sector: 'target', below: 3 }] },
      effects: [
        { type: 'security', sector: 'target', amount: 1 },
      ],
    },
    {
      id: 'push-back',
      label: 'Push back',
      tradeoff: 'You feel better. The public does not.',
      result: 'The argument runs for days.',
      cause: 'You pushed back when your weakest sector turned on you.',
      effects: [
        { type: 'publicTrust', size: '-medium' },
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
