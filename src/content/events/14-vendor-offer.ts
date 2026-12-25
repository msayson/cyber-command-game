import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'vendor-offer',
  status: 'draft',
  kind: 'pool',
  title: 'A vendor offer',
  when: { month: [2, 5], sectors: [{ sector: 'agencies', below: 3 }] },
  cast: { partner: 'partnerLead' },
  text: 'A monitoring vendor offers to watch the government agency networks around the clock, with a first-year discount that expires on Friday, as these discounts always do.\n\nTheir slides are mostly arrows. Underneath, the service is real: someone awake at night who will ring when an account does something it has never done. {partner} has heard decent things from another office.',
  variants: [
    { if: { facts: ['partner.quit'] }, text: 'A monitoring vendor offers to watch the government agency networks around the clock, with a first-year discount that expires on Friday, as these discounts always do.\n\nTheir slides are mostly arrows. Underneath, the service is real: someone awake at night who will ring when an account does something it has never done. Another office speaks decently of it.' },
  ],
  choices: [
    {
      id: 'buy',
      label: 'Buy it',
      tradeoff: 'Costs 2 budget. The agencies get safer.',
      result: 'Monitoring goes live at the agencies. In the first week it raises forty alerts, thirty-eight of them a payroll script. The other two are worth knowing about.',
      cause: 'You bought monitoring for the agencies.',
      cost: 2,
      effects: [
        { type: 'security', sector: 'agencies', amount: 1 },
      ],
    },
    {
      id: 'decline',
      label: 'Decline',
      tradeoff: 'The money stays free for later. One less thing to manage.',
      result: 'The vendor promises to call again. You feel briefly light, as people do after not buying something.',
      cause: 'You turned down the vendor offer.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
