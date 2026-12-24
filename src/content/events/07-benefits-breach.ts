import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'benefits-breach',
  status: 'draft',
  kind: 'story',
  title: 'Benefits agency breach',
  when: { month: [4, 4] },
  cast: { lead: 'incidentLead', junior: 'junior' },
  text: 'Claimant records at the benefits agency may have been accessed. You have 72 hours to report.',
  choices: [
    {
      id: 'lead-leads',
      label: '{lead} leads',
      tradeoff: 'Safe hands. {lead} carries another one.',
      result: '{lead} contains the breach.',
      cause: '{lead} led the benefits breach.',
      effects: [
        { type: 'strain', who: 'lead', size: 'large' },
        { type: 'trust', who: 'lead', size: 'small' },
        { type: 'busy', who: 'lead' },
        { type: 'security', sector: 'agencies', amount: 1 },
        { type: 'publicTrust', size: 'small' },
      ],
    },
    {
      id: 'junior-leads',
      label: '{junior} leads',
      tradeoff: '{junior} can grow. If not ready, it lands on {lead}.',
      result: '{junior} takes the call with visible nerves.',
      cause: 'You trusted {junior} to lead the benefits breach.',
      handledBy: 'junior',
      variants: [
        {
          if: { people: [{ who: 'junior', stat: 'response', below: 3 }] },
          result: '{junior} loses the thread by the second night. {lead} steps in, and so do you.',
          cause: 'You put {junior} in charge of the benefits breach too soon.',
        },
      ],
      effects: [
        { type: 'strain', who: 'junior', size: 'large' },
        { type: 'busy', who: 'junior' },
        { type: 'trust', who: 'junior', size: 'small' },
        { type: 'remember', fact: 'junior.led_breach' },
        {
          type: 'security',
          sector: 'agencies',
          amount: 1,
          if: {
            people: [
              { who: 'junior', stat: 'response', above: 2 },
            ],
          },
        },
        {
          type: 'publicTrust',
          size: 'small',
          if: {
            people: [
              { who: 'junior', stat: 'response', above: 2 },
            ],
          },
        },
        {
          type: 'publicTrust',
          size: '-small',
          if: {
            people: [
              { who: 'junior', stat: 'response', below: 3 },
            ],
          },
        },
      ],
    },
    {
      id: 'both-lead',
      label: 'Both lead',
      tradeoff: 'Covered, at a cost to everyone\'s week.',
      result: '{lead} and {junior} split the breach between them.',
      cause: '{lead} and {junior} shared the benefits breach.',
      effects: [
        { type: 'strain', who: 'lead', size: 'small' },
        { type: 'strain', who: 'junior', size: 'small' },
        { type: 'stress', size: 'medium' },
        { type: 'busy', who: 'lead' },
        { type: 'busy', who: 'junior' },
        { type: 'busy', who: 'player' },
        { type: 'security', sector: 'agencies', amount: 1 },
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
