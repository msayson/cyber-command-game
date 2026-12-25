import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-junior-month-4',
  status: 'draft',
  kind: 'conversation',
  title: 'Second-guessing',
  when: { month: [4, 4] },
  cast: { junior: 'junior', tired: 'mostStrained' },
  with: 'junior',
  text: '{junior} keeps replaying the last incident. There is a printout with times circled and, in one margin, "should have seen??"\n\n"Everyone else seems to just know," {junior.subject} says.\n\nBehind {junior.object}, the on-call rotation shows who has been paying for knowing: {tired}.',
  choices: [
    {
      id: 'encourage',
      label: 'Say what they did well',
      tradeoff: 'Time set aside for {junior}. It does not make your week any lighter.',
      result: 'You point out that the circled time was only visible afterwards, with three sources side by side. {junior} sits up straighter, looks at the margin for a while, and puts the printout in the bin with some ceremony.',
      cause: 'You encouraged {junior} in month 4.',
      effects: [
        { type: 'trust', who: 'junior', size: 'small' },
      ],
    },
    {
      id: 'coach',
      label: 'Coach on what to fix',
      tradeoff: 'Useful, and it takes a weight off you. It stings a little.',
      result: 'You turn the printout over and draw what to check first next time. {junior} takes notes, a little stung that there was an answer, and pins the drawing above the screen.',
      cause: 'You coached {junior} in month 4.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
