import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'probation-review',
  status: 'draft',
  kind: 'story',
  handler: 'finalReview',
  title: 'Probation review',
  when: { month: [6, 6] },
  cast: {},
  text: 'Six months are up. The board has read your record.',
  choices: [
    {
      id: 'hear-verdict',
      label: 'Hear the verdict',
      tradeoff: 'There is nothing left to change.',
      result: 'As you leave, a message arrives from an unknown sender: "You fixed the wrong thing."',
      cause: 'You faced your probation review.',
      effects: [
        { type: 'end', result: 'probation' },
      ],
    },
  ],
})
