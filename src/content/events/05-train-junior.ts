import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'train-junior',
  status: 'draft',
  kind: 'story',
  title: 'Train {junior}?',
  when: { month: [3, 3] },
  cast: { lead: 'incidentLead', junior: 'junior' },
  text: 'A month-long response course has a place for {junior}.',
  choices: [
    {
      id: 'train',
      label: 'Send {junior} on the course',
      tradeoff: 'A stronger {junior} later. Thinner cover now.',
      result: '{junior} leaves for a month.',
      cause: 'You sent {junior} to train and covered the gap.',
      recommendedBy: 'junior',
      effects: [
        { type: 'strain', who: 'lead', size: 'small', if: { facts: ['deputy_funded'] } },
        { type: 'strain', who: 'lead', size: 'medium', if: { notFacts: ['deputy_funded'] } },
        { type: 'trust', who: 'junior', size: 'small' },
        { type: 'remember', fact: 'junior.in_training' },
      ],
    },
    {
      id: 'keep-working',
      label: 'Keep {junior} working',
      tradeoff: 'Full cover now. No growth.',
      result: '{junior} stays on the desk.',
      cause: 'You kept {junior} on the desk instead of training.',
      effects: [
        { type: 'trust', who: 'junior', size: '-small' },
      ],
    },
  ],
})
