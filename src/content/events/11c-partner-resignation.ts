import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'partner-resignation',
  status: 'draft',
  kind: 'story',
  handler: 'resignation',
  title: '{partner} resigns',
  when: { month: [1, 6], facts: ['partner.resigning'] },
  cast: { partner: 'partnerLead', lead: 'incidentLead', junior: 'junior' },
  text: '{partner} asks for ten minutes and closes the door.\n\nThere is an envelope. "End of the month. I\'ll hand over the contact list properly. Some of them only pick up for me, so let me make the introductions." {partner.Subject} does not sit down.\n\nWhat you say next will be repeated, by you or by somebody.',
  choices: [
    {
      id: 'compromise',
      label: 'Offer a deal to stay three months',
      tradeoff: 'Costs 2 budget. {partner.Subject} may turn it down.',
      result: '{partner} reads the terms twice, asks for one change and agrees to three more months.',
      cause: 'You bought three more months from {partner}.',
      requires: { value: { name: 'budget', above: 1 } },
      effects: [
        { type: 'budget', amount: -2, if: { people: [{ who: 'partner', stat: 'trust', above: 39 }] } },
        { type: 'remember', fact: 'partner.staying', if: { people: [{ who: 'partner', stat: 'trust', above: 39 }] } },
        { type: 'trust', who: 'lead', size: '-small', if: { people: [{ who: 'partner', stat: 'trust', above: 39 }] } },
        { type: 'trust', who: 'junior', size: '-small', if: { people: [{ who: 'partner', stat: 'trust', above: 39 }] } },
        { type: 'stress', size: 'medium', if: { people: [{ who: 'partner', stat: 'trust', below: 40 }] } },
      ],
      variants: [
        {
          if: { people: [{ who: 'partner', stat: 'trust', below: 40 }] },
          result: '"I\'m sorry, but it\'s too little, too late."',
          cause: 'You offered {partner} a deal too late.',
        },
      ],
    },
    {
      id: 'aggressive',
      label: 'Blame {partner} publicly',
      tradeoff: 'Your review looks better with someone to blame.',
      result: '{partner} leaves that afternoon. Your statement says the partner relationships had been neglected. Two partners ring to ask if that is really what you meant.',
      cause: 'You blamed {partner} publicly on the way out.',
      effects: [
        { type: 'publicTrust', size: 'small' },
        { type: 'trust', who: 'lead', size: '-medium' },
        { type: 'trust', who: 'junior', size: '-medium' },
      ],
    },
    {
      id: 'conciliatory',
      label: 'Thank {partner} and plan the handover',
      tradeoff: 'You lose capability now, but part on good terms.',
      result: '{partner} spends the last weeks walking you through who to call, and who never to call on a Friday. The partners send a card. It is mostly addressed to {partner.object}.',
      cause: 'You let {partner} go well.',
      effects: [
        { type: 'publicTrust', size: '-small' },
        { type: 'stress', size: 'small' },
      ],
    },
  ],
})
