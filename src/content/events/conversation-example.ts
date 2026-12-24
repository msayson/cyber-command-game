import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'team-check-in-example',
  status: 'draft',
  kind: 'conversation',
  title: 'A short check-in',
  when: { month: [2, 4], facts: ['lead.leave_cancelled'] },
  cast: { lead: 'incidentLead' },
  with: 'lead',
  text: 'You sit down with {lead} for a quieter conversation.',
  choices: [
    {
      id: 'ask-about-work',
      label: 'Ask how the work is going',
      tradeoff: 'You learn more, but cannot promise immediate help.',
      result: '{lead} speaks more plainly about the load.',
      cause: 'You asked {lead} how the work was going.',
      effects: [
        { type: 'trust', who: 'lead', size: 'medium' },
        { type: 'remember', fact: 'briefing_complete' },
      ],
    },
  ],
})
