import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-junior-month-3',
  status: 'draft',
  kind: 'conversation',
  title: '{junior} checks in',
  when: { month: [3, 3] },
  cast: { junior: 'junior', tired: 'mostStrained' },
  with: 'junior',
  text: '{junior} wants to know how they are doing. In passing: "{tired} looks worn down."',
  choices: [
    {
      id: 'encourage',
      label: 'Say what they did well',
      tradeoff: 'It shapes how the month feels.',
      result: '{junior} sits up straighter.',
      cause: 'You encouraged {junior} in month 3.',
      effects: [
        { type: 'trust', who: 'junior', size: 'small' },
      ],
    },
    {
      id: 'coach',
      label: 'Coach on what to fix',
      tradeoff: 'It shapes how the month feels.',
      result: '{junior} takes notes, a little stung.',
      cause: 'You coached {junior} in month 3.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
