import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'good-press',
  status: 'draft',
  kind: 'pool',
  title: 'Good press',
  when: { month: [2, 5], facts: ['briefing_complete'] },
  cast: { partner: 'partnerLead', junior: 'junior' },
  text: 'Dana Okafor at the Courier rings, and for once she is not chasing a leak. A library system your office helped last month is back online and she would like to write about how.\n\nIt is a small, good story. She can fit one voice at the top of it.',
  choices: [
    {
      id: 'share-credit',
      label: 'Credit the team',
      tradeoff: 'A smaller headline. The people who did the work see their names.',
      result: 'The story quotes {junior} and {partner} and runs on page seven. {junior} sends it to family. {partner} pretends not to have saved a copy.',
      cause: 'You shared the credit for good press.',
      variants: [
        {
          if: { facts: ['partner.quit', 'junior.quit'] },
          tradeoff: 'A smaller headline. The people who did the work are named, though they are gone.',
          result: 'The story names {partner} and {junior}, who have left, and runs on page seven. Nobody in the office is there to save a copy.',
        },
        {
          if: { facts: ['partner.quit'] },
          result: 'The story quotes {junior} and runs on page seven. {junior} sends it to family.',
        },
        {
          if: { facts: ['junior.quit'] },
          result: 'The story quotes {partner} and runs on page seven. {partner} pretends not to have saved a copy.',
        },
      ],
      effects: [
        { type: 'publicTrust', size: 'small' },
        { type: 'trust', who: 'partner', size: 'small' },
        { type: 'trust', who: 'junior', size: 'small' },
      ],
    },
    {
      id: 'take-credit',
      label: 'Front it yourself',
      tradeoff: 'A bigger headline, which helps the office.',
      result: 'Your photo runs large on page three under "New director steadies cyber office". The board chair forwards it with a thumbs up. {junior} reads it, scrolls to the end, and scrolls back to check.',
      cause: 'You took the credit for good press.',
      variants: [
        {
          if: { facts: ['junior.quit'] },
          result: 'Your photo runs large on page three under "New director steadies cyber office". The board chair forwards it with a thumbs up. Nobody in the office mentions it.',
        },
      ],
      effects: [
        { type: 'publicTrust', size: 'medium' },
        { type: 'trust', who: 'junior', size: '-small' },
      ],
    },
  ],
})
