import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'probation-review',
  status: 'draft',
  kind: 'story',
  handler: 'finalReview',
  title: 'Probation review',
  when: { month: [6, 6] },
  cast: {},
  text: 'Six months are up. The board has had your record for a week: the decisions, who carried them, what the newspapers said and what state the three sectors are in.\n\nThe chair invites you to sit. There is a jug of water and one glass. Somebody has put yellow tabs on several pages of the file, and from here you cannot read which.\n\nThere is nothing left to change.',
  choices: [
    {
      id: 'hear-verdict',
      label: 'Hear the verdict',
      tradeoff: 'You find out what the last six months added up to.',
      result: 'The chair opens the file at the first yellow tab.',
      cause: 'You faced your probation review.',
      effects: [
        { type: 'end', result: 'probation' },
      ],
    },
  ],
})
