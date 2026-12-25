import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'resignation',
  status: 'draft',
  kind: 'story',
  handler: 'resignation',
  title: '{lead} resigns',
  when: { month: [6, 6], facts: ['lead.resigning'] },
  cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
  text: '{lead} asks for ten minutes and closes the door, which {lead.subject} has never done.\n\nThere is an envelope. {lead.Subject} puts it on your desk and squares it to the edge with one finger.\n\n"End of the month. I\'ll write up everything I can. Some of it\'s only in my head, so book me some time." {lead.Subject} does not sit down. Through the glass, {partner} has stopped typing and {junior} is making a poor attempt at ignoring the situation.\n\nWhat you say next will be repeated, by you or by somebody.',
  variants: [
    { if: { facts: ['partner.quit'] }, text: '{lead} asks for ten minutes and closes the door, which {lead.subject} has never done.\n\nThere is an envelope. {lead.Subject} puts it on your desk and squares it to the edge with one finger.\n\n"End of the month. I\'ll write up everything I can. Some of it\'s only in my head, so book me some time." {lead.Subject} does not sit down. Through the glass, the office has gone very quiet.\n\nWhat you say next will be repeated, by you or by somebody.' },
    { if: { facts: ['junior.quit'] }, text: '{lead} asks for ten minutes and closes the door, which {lead.subject} has never done.\n\nThere is an envelope. {lead.Subject} puts it on your desk and squares it to the edge with one finger.\n\n"End of the month. I\'ll write up everything I can. Some of it\'s only in my head, so book me some time." {lead.Subject} does not sit down. Through the glass, the office has gone very quiet.\n\nWhat you say next will be repeated, by you or by somebody.' },
  ],
  choices: [
    {
      id: 'investigate',
      label: 'Ask for the real reason first',
      tradeoff: '{lead} trusts you enough to answer. It will weigh on you.',
      result: 'You ask, and then you stop talking. {lead} looks at the envelope for a while and tells you where to look. You spend your evenings that week going through the rota, the tickets and the calendar. It has been building for months, and most of it was visible from your chair.',
      cause: 'You stopped to find out why {lead} was leaving.',
      requires: {
        value: { name: 'stress', below: 75 },
        people: [
          { who: 'lead', stat: 'trust', above: 49 },
        ],
      },
      effects: [
        { type: 'stress', size: 'small' },
        { type: 'remember', fact: 'lead.investigated' },
      ],
    },
    {
      id: 'aggressive',
      label: 'Blame {lead} publicly',
      tradeoff: 'Your review looks better with someone to blame. The team will not forgive it.',
      result: '{lead} leaves that afternoon. Your statement says the office\'s weaknesses were the responsibility of its incident lead. The board seems satisfied. {partner} reads it twice. {junior} asks nobody anything for the rest of the week.',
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
          result: '{lead} leaves that afternoon. Your statement says the office\'s weaknesses were the responsibility of its incident lead. The board seems satisfied. Nobody left in the office says a word about it.',
        },
        {
          if: { value: { name: 'stress', above: 69 }, facts: ['junior.quit'] },
          label: 'You know what, fuck you, {lead}.',
          result: '{lead} leaves that afternoon. Your statement says the office\'s weaknesses were the responsibility of its incident lead. The board seems satisfied. Nobody left in the office says a word about it.',
        },
        {
          if: { value: { name: 'stress', above: 69 } },
          label: 'You know what, fuck you, {lead}.',
        },
        {
          if: { facts: ['partner.quit'] },
          result: '{lead} leaves that afternoon. Your statement says the office\'s weaknesses were the responsibility of its incident lead. The board seems satisfied. Nobody left in the office says a word about it.',
        },
        {
          if: { facts: ['junior.quit'] },
          result: '{lead} leaves that afternoon. Your statement says the office\'s weaknesses were the responsibility of its incident lead. The board seems satisfied. Nobody left in the office says a word about it.',
        },
      ],
    },
    {
      id: 'compromise',
      label: 'Offer a deal to stay three months',
      tradeoff: 'Costs 2 budget. It only works if {lead} still trusts you.',
      result: '{lead} reads the terms, crosses one out in your favour and agrees to three more months. The others work out what it cost by lunchtime.',
      cause: 'You bought three more months from {lead}.',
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
        {
          type: 'trust',
          who: 'partner',
          size: '-medium',
          if: {
            people: [
              { who: 'lead', stat: 'trust', above: 39 },
            ],
          },
        },
        {
          type: 'trust',
          who: 'junior',
          size: '-medium',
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
      result: '{lead} agrees to help find a successor and to answer the phone for a month after that. There is a cake. {lead} says a few words, mostly about where the documentation is.',
      cause: 'You let {lead} go well and kept the door open.',
      effects: [
        { type: 'publicTrust', size: '-small' },
        { type: 'stress', size: 'medium' },
      ],
    },
  ],
})
