import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'junior-resignation',
  status: 'draft',
  kind: 'story',
  handler: 'resignation',
  title: '{junior} resigns',
  when: { month: [1, 6], facts: ['junior.resigning'] },
  cast: { junior: 'junior', lead: 'incidentLead', partner: 'partnerLead' },
  text: '{junior} asks if you have a minute, then stays standing by the door.\n\n"I wanted you to hear it from me. End of the month." The envelope has been opened and resealed at least once. "I\'ve written down everything I look after. It\'s longer than I thought."\n\nWhat you say next will be repeated, by you or by somebody.',
  choices: [
    {
      id: 'compromise',
      label: 'Offer a deal to stay three months',
      tradeoff: 'Costs 2 budget. {junior.Subject} may turn it down.',
      result: '{junior} takes the terms home, comes back with them signed and agrees to three more months. {junior.Subject} does not look relieved yet.',
      cause: 'You bought three more months from {junior}.',
      requires: { value: { name: 'budget', above: 1 } },
      effects: [
        { type: 'budget', amount: -2, if: { people: [{ who: 'junior', stat: 'trust', above: 39 }] } },
        { type: 'remember', fact: 'junior.staying', if: { people: [{ who: 'junior', stat: 'trust', above: 39 }] } },
        { type: 'trust', who: 'lead', size: '-small', if: { people: [{ who: 'junior', stat: 'trust', above: 39 }] } },
        { type: 'trust', who: 'partner', size: '-small', if: { people: [{ who: 'junior', stat: 'trust', above: 39 }] } },
        { type: 'stress', size: 'medium', if: { people: [{ who: 'junior', stat: 'trust', below: 40 }] } },
      ],
      variants: [
        {
          if: { people: [{ who: 'junior', stat: 'trust', below: 40 }] },
          result: '"I\'m sorry, but it\'s too little, too late."',
          cause: 'You offered {junior} a deal too late.',
        },
      ],
    },
    {
      id: 'aggressive',
      label: 'Blame {junior} publicly',
      tradeoff: 'Your review looks better with someone to blame.',
      result: '{junior} leaves that afternoon. Your statement says errors by junior staff contributed to the office\'s weaknesses. {junior.Subject} had been here less than a year.',
      cause: 'You blamed {junior} publicly on the way out.',
      effects: [
        { type: 'publicTrust', size: 'small' },
        { type: 'trust', who: 'lead', size: '-medium' },
        { type: 'trust', who: 'partner', size: '-medium' },
      ],
    },
    {
      id: 'conciliatory',
      label: 'Thank {junior} and write a reference',
      tradeoff: 'You lose capability now, but part on good terms.',
      result: '{junior} reads the reference at the desk, then reads it again. {junior.Subject} spends the last week labelling cables and leaving notes for whoever comes next.',
      cause: 'You let {junior} go well.',
      effects: [
        { type: 'publicTrust', size: '-small' },
        { type: 'stress', size: 'small' },
      ],
    },
  ],
})
