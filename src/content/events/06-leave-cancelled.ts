import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'leave-cancelled',
  status: 'draft',
  kind: 'story',
  title: 'Leave cancelled',
  when: { month: [3, 3], notFacts: ['lead.quit'], facts: ['junior.in_training'] },
  cast: { lead: 'incidentLead', junior: 'junior' },
  text: 'With {junior} away, the on-call rotation only works if somebody gives something up. {lead} has already decided who. A week of leave, booked in January, is now a line through a calendar.\n\nYou find out from the calendar, not from {lead.object}. When you ask, {lead.subject} shrugs. "It was only a week at my sister\'s. She\'s used to it."\n\nAccepting solves your problem today. {lead.Subject} would not call it a sacrifice, and would not thank you for calling it one.',
  choices: [
    {
      id: 'accept',
      label: 'Accept it',
      tradeoff: 'The desk stays covered and so does your month. {lead} gets no break.',
      result: '{lead} nods and goes back to work. On the Monday of the lost week {lead.subject} is in before seven, answering tickets that could have waited, with a photograph of a coastline as {lead.possessive} screen background.',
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
      tradeoff: '{lead} recovers. You are thin for a week, and people notice the slower answers.',
      result: '{lead} argues for ten minutes, lists four things nobody else can do, then writes them down and goes home. You handle two of them badly and one not at all. A district office complains. {lead} sends one photograph, of a grey sea, with no message.',
      cause: 'You sent {lead} home to rest.',
      effects: [
        { type: 'strain', who: 'lead', size: '-large' },
        { type: 'trust', who: 'lead', size: 'medium' },
        { type: 'publicTrust', size: '-small' },
      ],
    },
  ],
})
