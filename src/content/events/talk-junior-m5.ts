import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-junior-month-5',
  status: 'draft',
  kind: 'conversation',
  title: 'Looking ahead',
  when: { month: [5, 5] },
  cast: { junior: 'junior', tired: 'mostStrained' },
  with: 'junior',
  text: '{junior} has a message open from a private firm: better pay, no weekends, a chair that adjusts. {junior.Subject} has not replied.\n\n"I suppose I\'m asking whether there\'s a future on this team," {junior.subject} says. "Also who would cover." You both look at the on-call rotation, and at the most crowded line on it: {tired}.',
  choices: [
    {
      id: 'encourage',
      label: 'Say what they did well',
      tradeoff: 'Time set aside for {junior}. It does not make your week any lighter.',
      result: 'You say what {junior.subject} has become good at since autumn, with examples. {junior} sits up straighter and closes the message without deleting it, which seems fair.',
      cause: 'You encouraged {junior} in month 5.',
      effects: [
        { type: 'trust', who: 'junior', size: 'small' },
      ],
    },
    {
      id: 'coach',
      label: 'Coach on what to fix',
      tradeoff: 'Useful, and it takes a weight off you. It stings a little.',
      result: 'You lay out what the next year would need from {junior.object} to run the desk alone. It is a long list. {junior} takes notes, a little stung, and also asks when {junior.subject} can start.',
      cause: 'You coached {junior} in month 5.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
