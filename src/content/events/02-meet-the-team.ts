import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'meet-the-team',
  status: 'draft',
  kind: 'story',
  title: 'Meet the team',
  when: { month: [1, 1] },
  cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
  text: 'The team gathers. You have time for one good question.',
  choices: [
    {
      id: 'ask-incidents',
      label: 'Ask {lead} where the last incidents hit',
      tradeoff: 'You learn how hospitals stand.',
      result: '{lead} walks you through the hospital record.',
      cause: 'You asked {lead} about past incidents first.',
      effects: [
        { type: 'reveal', sector: 'hospitals' },
        { type: 'remember', fact: 'briefing_complete' },
      ],
    },
    {
      id: 'ask-partners',
      label: 'Ask {partner} what partners complain about',
      tradeoff: 'You learn how schools stand.',
      result: '{partner} tells you what schools say in private.',
      cause: 'You asked {partner} about the partners first.',
      effects: [
        { type: 'reveal', sector: 'schools' },
        { type: 'trust', who: 'partner', size: 'small' },
        { type: 'remember', fact: 'briefing_complete' },
      ],
    },
    {
      id: 'ask-gaps',
      label: 'Ask {junior} what nobody has checked',
      tradeoff: 'You learn how government agencies stand.',
      result: '{junior} nervously shows you an agency audit.',
      cause: 'You asked {junior} what had been missed.',
      effects: [
        { type: 'reveal', sector: 'agencies' },
        { type: 'trust', who: 'junior', size: 'small' },
        { type: 'remember', fact: 'briefing_complete' },
      ],
    },
  ],
})
