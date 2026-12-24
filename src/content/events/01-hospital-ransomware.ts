import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'hospital-ransomware',
  status: 'draft',
  kind: 'story',
  title: 'Ransomware on day one',
  when: { month: [1, 1] },
  cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
  text: 'Your first morning. A regional hospital has lost its records system to ransomware.',
  choices: [
    {
      id: 'lead-leads',
      label: 'Let {lead} lead',
      tradeoff: 'Quick and practised. {lead} carries it alone.',
      result: '{lead} takes the incident and does not look back.',
      cause: 'You let {lead} carry the day-one ransomware.',
      effects: [
        { type: 'strain', who: 'lead', size: 'medium' },
        { type: 'trust', who: 'lead', size: 'medium' },
      ],
    },
    {
      id: 'take-over',
      label: 'Take over',
      tradeoff: 'You set the direction. {lead} is sidelined and you feel the weight.',
      result: 'You run the response yourself.',
      cause: 'You took the day-one ransomware away from {lead}.',
      effects: [
        { type: 'stress', size: 'large' },
        { type: 'trust', who: 'lead', size: '-small' },
      ],
    },
    {
      id: 'coordinate-team',
      label: 'Coordinate as a team',
      tradeoff: 'Slower to start. The load is shared.',
      result: 'Everyone takes a piece of the response.',
      cause: 'You ran the day-one ransomware as a team.',
      effects: [
        { type: 'strain', who: 'lead', size: 'small' },
        { type: 'trust', who: 'lead', size: 'small' },
        { type: 'strain', who: 'partner', size: 'small' },
        { type: 'strain', who: 'junior', size: 'small' },
        { type: 'stress', size: 'small' },
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
