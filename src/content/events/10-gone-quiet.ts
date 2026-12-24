import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'gone-quiet',
  status: 'draft',
  kind: 'conversation',
  title: '{lead} has gone quiet',
  when: { month: [5, 5] },
  cast: { lead: 'incidentLead', partner: 'partnerLead' },
  with: 'lead',
  text: '{lead} has stopped joking in the morning briefing. You have one conversation this month.',
  variants: [
    {
      if: { facts: ['lead.leave_cancelled'] },
      text: '{lead} has not mentioned the cancelled leave, or anything else. You have one conversation this month.',
    },
  ],
  choices: [
    {
      id: 'ask-directly',
      label: 'Ask what is wrong',
      tradeoff: 'Blunt. It weighs on you, but the team sees you ask.',
      result: '{lead} says, "Ask me after the next one." {partner} is glad somebody asked.',
      cause: 'You asked {lead} what was wrong.',
      effects: [
        { type: 'stress', size: 'small' },
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'offer-time',
      label: 'Just sit and listen',
      tradeoff: 'Gentle. Little gets decided.',
      result: '{lead} talks about nothing much, for a long time.',
      cause: 'You made time for {lead} when it got quiet.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
