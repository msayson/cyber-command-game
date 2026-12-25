import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-junior-month-3',
  status: 'draft',
  kind: 'conversation',
  title: '{junior} checks in',
  when: { month: [3, 3] },
  cast: { junior: 'junior', tired: 'mostStrained' },
  with: 'junior',
  text: '{junior} hovers until the room is empty. "Can I ask how you think I\'m doing? Properly. You can be honest, I\'ve eaten."\n\nOn the whiteboard behind {junior.object}, someone has drawn a small cloud over one name on the on-call rotation: {tired}.',
  choices: [
    {
      id: 'encourage',
      label: 'Say what they did well',
      tradeoff: 'Time set aside for {junior}. It does not make your week any lighter.',
      result: 'You name two things {junior.subject} did that nobody asked for and both mattered. {junior} sits up straighter and says "Right. Good. Right," and walks into the door frame on the way out.',
      cause: 'You encouraged {junior} in month 3.',
      effects: [
        { type: 'trust', who: 'junior', size: 'small' },
      ],
    },
    {
      id: 'coach',
      label: 'Coach on what to fix',
      tradeoff: 'Useful, and it takes a weight off you. It stings a little.',
      result: 'You explain that asking early beats being right late. {junior} takes notes, a little stung. The next morning {junior.subject} asks early, twice, and both are worth asking.',
      cause: 'You coached {junior} in month 3.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
