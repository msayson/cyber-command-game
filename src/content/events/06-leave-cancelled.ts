import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'leave-cancelled',
  status: 'draft',
  kind: 'story',
  title: 'Leave cancelled',
  when: { month: [3, 3], facts: ['junior.in_training'] },
  cast: { lead: 'incidentLead', junior: 'junior' },
  text: 'With {junior} away, {lead} has cancelled a week of leave.',
  choices: [
    {
      id: 'accept',
      label: 'Accept it',
      tradeoff: 'The desk stays covered. {lead} gets no break.',
      result: '{lead} nods and goes back to work.',
      cause: '{lead} gave up a week of leave. You let it happen.',
      effects: [
        { type: 'strain', who: 'lead', size: 'medium' },
        { type: 'trust', who: 'lead', size: '-small' },
        { type: 'stress', size: 'medium' },
        { type: 'busy', who: 'lead' },
        { type: 'busy', who: 'player' },
        { type: 'remember', fact: 'lead.leave_cancelled' },
      ],
    },
    {
      id: 'insist-rest',
      label: 'Make {lead} rest',
      tradeoff: '{lead} recovers. You are thin for a week, and people notice.',
      result: '{lead} argues, then goes home.',
      cause: 'You sent {lead} home to rest.',
      effects: [
        { type: 'strain', who: 'lead', size: '-large' },
        { type: 'trust', who: 'lead', size: 'medium' },
        { type: 'publicTrust', size: '-small' },
      ],
    },
  ],
})
