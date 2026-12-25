import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'resignation-after-investigation',
  status: 'draft',
  kind: 'story',
  handler: 'resignation',
  title: 'The real reason',
  when: { month: [1, 6], facts: ['lead.investigated'] },
  cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
  text: 'It takes a week to see it. {lead} has been on call 140 of the last 180 nights. The escalation list has one name on it. Three requests for help went into a planning document that nobody, including you, opened.\n\n{lead} has carried every crisis and never once said it was too much. Now you know.\n\n{lead.Subject} is still waiting for your answer.',
  choices: [
    {
      id: 'aggressive',
      label: 'Blame {lead} publicly',
      tradeoff: 'Your review looks better with someone to blame. You now know it is not true.',
      result: '{lead} leaves that afternoon, with the on-call rotation you found still on your desk. Your statement says the office\'s weaknesses were the responsibility of its incident lead. {partner} helped you pull the numbers, and knows better.',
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
          if: { value: { name: 'stress', above: 69 }, facts: ['partner.quit'] },
          label: 'You know what, fuck you, {lead}.',
          result: '{lead} leaves that afternoon, with the on-call rotation you found still on your desk. Your statement says the office\'s weaknesses were the responsibility of its incident lead. You pulled the numbers yourself, and you know better.',
        },
        {
          if: { value: { name: 'stress', above: 69 }, facts: ['junior.quit'] },
          label: 'You know what, fuck you, {lead}.',
          result: '{lead} leaves that afternoon, with the on-call rotation you found still on your desk. Your statement says the office\'s weaknesses were the responsibility of its incident lead. You pulled the numbers yourself, and you know better.',
        },
        {
          if: { value: { name: 'stress', above: 69 } },
          label: 'You know what, fuck you, {lead}.',
        },
        {
          if: { facts: ['partner.quit'] },
          result: '{lead} leaves that afternoon, with the on-call rotation you found still on your desk. Your statement says the office\'s weaknesses were the responsibility of its incident lead. You pulled the numbers yourself, and you know better.',
        },
        {
          if: { facts: ['junior.quit'] },
          result: '{lead} leaves that afternoon, with the on-call rotation you found still on your desk. Your statement says the office\'s weaknesses were the responsibility of its incident lead. You pulled the numbers yourself, and you know better.',
        },
      ],
    },
    {
      id: 'compromise',
      label: 'Offer a deal to stay three months',
      tradeoff: 'Costs 2 budget. {lead.Subject} may turn it down.',
      result: '{lead} agrees to three more months, on terms the whole team can see are fair: a second name on the escalation list and a week of leave that nobody is allowed to cancel.',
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
      tradeoff: 'You lose capability now, but part on good terms.',
      result: '{lead} agrees to help find a successor. The team hears why, from {lead}, who also hears, from you, that it should have been noticed sooner.',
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
