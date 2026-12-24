import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'vendor-offer',
  status: 'draft',
  kind: 'pool',
  title: 'A vendor offer',
  when: { month: [2, 5], sectors: [{ sector: 'agencies', below: 3 }] },
  cast: { partner: 'partnerLead' },
  text: 'A vendor offers monitoring for government agencies at a one-time price.',
  choices: [
    {
      id: 'buy',
      label: 'Buy it',
      tradeoff: 'Costs 2 budget. Agencies get safer.',
      result: 'Monitoring goes live at the agencies.',
      cause: 'You bought monitoring for the agencies.',
      cost: 2,
      effects: [
        { type: 'security', sector: 'agencies', amount: 1 },
      ],
    },
    {
      id: 'decline',
      label: 'Decline',
      tradeoff: 'Money stays free for later.',
      result: 'The vendor promises to call again.',
      cause: 'You turned down the vendor offer.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
