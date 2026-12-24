import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'gap-hit-deputy',
  status: 'draft',
  kind: 'story',
  title: 'Your gap gets hit',
  when: { month: [5, 5], notFacts: ['deputy_funded'] },
  cast: { lead: 'incidentLead' },
  text: 'Two smaller incidents land on the same weekend, and there is no deputy.',
  choices: [
    {
      id: 'handle-in-house',
      label: '{lead} handles both',
      tradeoff: 'Free. A brutal weekend for you both.',
      result: '{lead} works both incidents end to end.',
      cause: '{lead} covered two incidents alone in one weekend.',
      effects: [
        { type: 'strain', who: 'lead', size: 'large' },
        { type: 'stress', size: 'large' },
        { type: 'busy', who: 'lead' },
        { type: 'busy', who: 'player' },
        { type: 'publicTrust', size: '-small' },
      ],
    },
    {
      id: 'outside-help',
      label: 'Pay for outside help with one',
      tradeoff: 'Costs budget. {lead} still works the other.',
      result: 'A contractor takes one incident and {lead} takes the other.',
      cause: 'You bought help for one of two weekend incidents.',
      cost: 3,
      effects: [
        { type: 'strain', who: 'lead', size: 'small' },
        { type: 'busy', who: 'lead' },
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
