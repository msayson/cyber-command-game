import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-junior-month-2',
  status: 'draft',
  kind: 'conversation',
  title: 'Lunch with {junior}',
  when: { month: [2, 2] },
  cast: { junior: 'junior', tired: 'mostStrained' },
  with: 'junior',
  text: '{junior} takes you to the noodle place with the wobbly tables and produces a list of questions on a folded sheet. Number one is crossed out. Number four is "was the log all right".\n\nWhile {junior.subject} hunts for a pen, you read the on-call rotation on {junior.possessive} phone. One name is on it far too often: {tired}.',
  choices: [
    {
      id: 'encourage',
      label: 'Say what they did well',
      tradeoff: 'Time set aside for {junior}. It does not make your week any lighter.',
      result: 'You tell {junior.object} the log was the reason the hospital\'s timeline held together. {junior.Subject} sits up straighter, asks you to repeat which part, and does not write it down, which is how you know it went in.',
      cause: 'You encouraged {junior} in month 2.',
      effects: [
        { type: 'trust', who: 'junior', size: 'small' },
      ],
    },
    {
      id: 'coach',
      label: 'Coach on what to fix',
      tradeoff: 'Useful, and it takes a weight off you. It stings a little.',
      result: 'You go through what to fix: times first, guesses marked as guesses. {junior} takes notes, a little stung, and then asks a good follow-up. It is a relief to have someone who will not need telling twice.',
      cause: 'You coached {junior} in month 2.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
