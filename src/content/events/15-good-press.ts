import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'good-press',
  status: 'draft',
  kind: 'pool',
  title: 'Good press',
  when: { month: [2, 5], facts: ['briefing_complete'] },
  cast: { partner: 'partnerLead', junior: 'junior' },
  text: 'A reporter wants to write about something your office did well.',
  choices: [
    {
      id: 'share-credit',
      label: 'Credit the team',
      tradeoff: 'A smaller headline. The team is pleased.',
      result: 'The story quotes {junior} and {partner}.',
      cause: 'You shared the credit for good press.',
      effects: [
        { type: 'publicTrust', size: 'small' },
        { type: 'trust', who: 'partner', size: 'small' },
        { type: 'trust', who: 'junior', size: 'small' },
      ],
    },
    {
      id: 'take-credit',
      label: 'Front it yourself',
      tradeoff: 'A bigger headline. The team notices.',
      result: 'Your photo runs large.',
      cause: 'You took the credit for good press.',
      effects: [
        { type: 'publicTrust', size: 'medium' },
        { type: 'trust', who: 'junior', size: '-small' },
      ],
    },
  ],
})
