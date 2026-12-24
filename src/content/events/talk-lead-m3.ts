import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-lead-month-3',
  status: 'draft',
  kind: 'conversation',
  title: 'Coffee with {lead}',
  when: { month: [3, 3] },
  cast: { lead: 'incidentLead', partner: 'partnerLead' },
  with: 'lead',
  text: '{lead} makes coffee the slow way, with a paper filter, and offers you a cup without asking how you take it.\n\n{lead.Subject} talks about the old incidents, the flood year, the week with no heating. {lead.Subject} skips this year entirely.',
  choices: [
    {
      id: 'ask-load',
      label: 'Ask about the workload',
      tradeoff: 'It weighs on you. The team sees you ask.',
      result: '"It\'s fine," says {lead}. The pause before it is longer than the last one. {lead.Subject} rinses the cup twice and mentions that {lead.possessive} sister has stopped inviting {lead.object} to things. {partner} is glad somebody asked.',
      cause: 'You asked {lead} about the workload in month 3.',
      effects: [
        { type: 'stress', size: 'small' },
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'talk-shop',
      label: 'Talk shop',
      tradeoff: 'Easier on you both. Nothing gets said.',
      result: 'You ask why the slow way. {lead} explains that it takes four minutes during which nobody can reasonably interrupt. {lead.Subject} relaxes a little, and you stand there for all four.',
      cause: 'You talked shop with {lead} in month 3.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
