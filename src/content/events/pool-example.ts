import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'budget-cut-example',
  status: 'draft',
  kind: 'pool',
  weight: 1,
  cooldown: 1,
  title: 'A budget cut arrives',
  when: { month: [2, 5], facts: ['briefing_complete'] },
  cast: {},
  text: 'A last-minute budget cut reduces what the Highlands can fund.',
  choices: [
    {
      id: 'protect-core',
      label: 'Protect core services',
      tradeoff: 'Core coverage remains intact, but flexibility disappears.',
      result: 'You protect the services already carrying the most risk.',
      cause: 'You protected core services when the budget was cut.',
      effects: [{ type: 'budget', amount: -2 }],
    },
    {
      id: 'cut-project',
      label: 'Cut a new project',
      tradeoff: 'The team keeps its existing capacity, but improvement waits.',
      result: 'You pause the proposed improvement.',
      cause: 'You cut a new project instead of existing coverage.',
      effects: [{ type: 'budget', amount: -1 }],
    },
  ],
})
