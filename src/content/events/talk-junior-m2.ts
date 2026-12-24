import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-junior-month-2',
  status: 'draft',
  kind: 'conversation',
  title: 'Lunch with {junior}',
  when: { month: [2, 2] },
  cast: { junior: 'junior', tired: 'mostStrained' },
  with: 'junior',
  text: '{junior} has a list of questions. In passing: "{tired} looks worn down."',
  choices: [
    {
      id: 'encourage',
      label: 'Say what they did well',
      tradeoff: 'It shapes how the month feels.',
      result: '{junior} sits up straighter.',
      cause: 'You encouraged {junior} in month 2.',
      effects: [
        { type: 'trust', who: 'junior', size: 'small' },
      ],
    },
    {
      id: 'coach',
      label: 'Coach on what to fix',
      tradeoff: 'It shapes how the month feels.',
      result: '{junior} takes notes, a little stung.',
      cause: 'You coached {junior} in month 2.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
