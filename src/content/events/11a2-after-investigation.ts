import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'resignation-after-investigation',
  status: 'draft',
  kind: 'story',
  handler: 'resignation',
  title: 'The real reason',
  when: { month: [6, 6], facts: ['lead.investigated'] },
  cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
  text: '{lead} has carried every crisis and never once said it was too much. Now you know.',
  choices: [
    {
      id: 'aggressive',
      label: 'Blame {lead} publicly',
      tradeoff: 'Your review looks better. The team will not forgive it.',
      result: '{lead} leaves. The others saw what you did.',
      cause: 'You blamed {lead} publicly on the way out.',
      effects: [
        { type: 'publicTrust', size: 'medium' },
        { type: 'trust', who: 'partner', size: '-severe' },
        { type: 'trust', who: 'junior', size: '-severe' },
        { type: 'trust', who: 'partner', size: '-medium' },
        { type: 'trust', who: 'junior', size: '-medium' },
      ],
      variants: [
        {
          if: { value: { name: 'stress', above: 69 } },
          label: 'You know what, fuck you, {lead}.',
        },
      ],
    },
    {
      id: 'compromise',
      label: 'Offer a deal to stay three months',
      tradeoff: 'Costs 2 budget. It only works if {lead} still trusts you.',
      result: '{lead} agrees to three more months, on terms the whole team can see are fair.',
      cause: 'You fixed what was driving {lead} out.',
      requires: { value: { name: 'budget', above: 1 } },
      effects: [
        {
          type: 'budget',
          amount: -2,
          if: {
            people: [
              { who: 'lead', stat: 'trust', above: 39 },
            ],
          },
        },
        {
          type: 'publicTrust',
          size: 'small',
          if: {
            people: [
              { who: 'lead', stat: 'trust', above: 39 },
            ],
          },
        },
        {
          type: 'remember',
          fact: 'lead.staying',
          if: {
            people: [
              { who: 'lead', stat: 'trust', above: 39 },
            ],
          },
        },
      ],
      variants: [
        {
          if: {
            people: [
              { who: 'lead', stat: 'trust', below: 40 },
            ],
          },
          result: '"I\'m sorry, but it\'s too little, too late."',
          cause: 'You offered {lead} a deal too late.',
        },
      ],
    },
    {
      id: 'conciliatory',
      label: 'Thank {lead} and plan the handover',
      tradeoff: 'You lose capability now. {lead} will still take your call.',
      result: '{lead} agrees to help find a successor. The team hears why, from {lead}.',
      cause: 'You let {lead} go well and kept the door open.',
      effects: [
        { type: 'publicTrust', size: '-small' },
        { type: 'stress', size: 'medium' },
        { type: 'trust', who: 'partner', size: 'small' },
        { type: 'trust', who: 'junior', size: 'small' },
      ],
    },
  ],
})
