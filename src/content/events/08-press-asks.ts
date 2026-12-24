import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'press-asks',
  status: 'draft',
  kind: 'story',
  title: 'The press asks who was at fault',
  when: { month: [4, 4] },
  cast: { lead: 'incidentLead', junior: 'junior' },
  text: 'A reporter wants to know who is responsible for the breach.',
  choices: [
    {
      id: 'name-lead',
      label: 'Name {lead}',
      tradeoff: 'The press moves on. {lead} will remember.',
      result: 'Your statement names who led the response.',
      cause: 'You named the person who led the breach response.',
      effects: [
        { type: 'publicTrust', size: 'small' },
        { type: 'strain', who: 'lead', size: 'large', if: { notFacts: ['junior.led_breach'] } },
        { type: 'trust', who: 'lead', size: '-severe', if: { notFacts: ['junior.led_breach'] } },
        { type: 'trust', who: 'lead', size: '-small', if: { facts: ['junior.led_breach'] } },
        { type: 'strain', who: 'junior', size: 'large', if: { facts: ['junior.led_breach'] } },
        { type: 'trust', who: 'junior', size: '-severe', if: { facts: ['junior.led_breach'] } },
      ],
      variants: [
        {
          if: { facts: ['junior.led_breach'] },
          label: 'Name {junior}',
          tradeoff: 'The press moves on. {junior} will be shaken.',
        },
      ],
    },
    {
      id: 'take-blame',
      label: 'Take the blame yourself',
      tradeoff: 'The public blames you. {lead} sees what you did.',
      result: 'You tell the reporter the decisions were yours.',
      cause: 'You took the blame for the breach yourself.',
      effects: [
        { type: 'publicTrust', size: '-medium' },
        { type: 'trust', who: 'lead', size: 'medium' },
      ],
    },
    {
      id: 'defer',
      label: 'Defer until the review ends',
      tradeoff: 'No one is named. It looks evasive.',
      result: 'You promise findings later.',
      cause: 'You declined to answer who was at fault.',
      effects: [
        { type: 'publicTrust', size: '-small' },
      ],
    },
  ],
})
