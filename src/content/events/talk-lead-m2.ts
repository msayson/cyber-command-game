import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-lead-month-2',
  status: 'draft',
  kind: 'conversation',
  title: 'Late at the desk',
  when: { month: [2, 2] },
  cast: { lead: 'incidentLead', partner: 'partnerLead' },
  with: 'lead',
  text: 'It is past eight. {lead} is still here, eating crackers over the keyboard and closing tickets that are not urgent. The first report on the hospital is filed, and the rebuild has weeks to run. There is no particular reason to stay.\n\n"If you are waiting for me to leave first," {lead.subject} says without looking up, "you will be here a while."',
  choices: [
    {
      id: 'ask-load',
      label: 'Ask about the workload',
      tradeoff: 'It weighs on you. The team sees you ask.',
      result: '"It is fine," says {lead}, and then explains for a quarter of an hour exactly how many things are fine: the on-call phone, the patch backlog, the two dark screens nobody will pay to replace. {partner} is glad somebody asked.',
      cause: 'You asked {lead} about the workload in month 2.',
      effects: [
        { type: 'stress', size: 'small' },
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'talk-shop',
      label: 'Talk shop',
      tradeoff: 'Easier on you both. Nothing gets said.',
      result: 'You ask about the worst one {lead.subject} ever worked. {lead} relaxes a little and tells it properly, with the ending where the server turns out to be under a sink. You both go home in a better mood than you arrived.',
      cause: 'You talked shop with {lead} in month 2.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
