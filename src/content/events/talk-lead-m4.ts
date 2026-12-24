import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-lead-month-4',
  status: 'draft',
  kind: 'conversation',
  title: 'After the breach',
  when: { month: [4, 4] },
  cast: { lead: 'incidentLead', partner: 'partnerLead' },
  with: 'lead',
  text: '{lead} is rewriting a runbook nobody asked for: what to do, step by step, if the incident lead cannot be reached.\n\nOn the screen, the cursor sits after the words "In that case, call".',
  choices: [
    {
      id: 'ask-load',
      label: 'Ask about the workload',
      tradeoff: 'It weighs on you. The team sees you ask.',
      result: '"It\'s fine," says {lead}, and scrolls up so you cannot see the line. "Just tidying." You ask who the runbook says to call. {lead.Subject} says that is the part {lead.subject} is stuck on. {partner} is glad somebody asked.',
      cause: 'You asked {lead} about the workload in month 4.',
      effects: [
        { type: 'stress', size: 'small' },
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'talk-shop',
      label: 'Talk shop',
      tradeoff: 'Easier on you both. Nothing gets said.',
      result: 'You suggest a better order for the first five steps. {lead} disagrees, correctly, and enjoys it. {lead.Subject} relaxes a little. The last line is still unfinished when you leave.',
      cause: 'You talked shop with {lead} in month 4.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
