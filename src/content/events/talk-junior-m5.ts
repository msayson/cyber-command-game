import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-junior-month-5',
  status: 'draft',
  kind: 'conversation',
  title: 'Looking ahead',
  when: { month: [5, 5] },
  cast: { junior: 'junior', tired: 'mostStrained' },
  with: 'junior',
  text: '{junior} asks whether there is a future on this team. In passing: "{tired} looks worn down."',
  choices: [
    {
      id: 'encourage',
      label: 'Say what they did well',
      tradeoff: 'It shapes how the month feels.',
      result: '{junior} sits up straighter.',
      cause: 'You encouraged {junior} in month 5.',
      effects: [
        { type: 'trust', who: 'junior', size: 'small' },
      ],
    },
    {
      id: 'coach',
      label: 'Coach on what to fix',
      tradeoff: 'It shapes how the month feels.',
      result: '{junior} takes notes, a little stung.',
      cause: 'You coached {junior} in month 5.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
