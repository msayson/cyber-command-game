import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'gone-quiet',
  status: 'draft',
  kind: 'conversation',
  title: '{lead} has gone quiet',
  when: { month: [5, 5] },
  cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
  with: 'lead',
  text: '{lead} has stopped joking in the morning briefing. The reports are still on time and still correct. They are shorter.\n\n{partner} noticed first. {junior} noticed that {lead} no longer corrects {junior.possessive} drafts, only approves them.\n\nYou have one conversation left this month. This could be the place to spend it.',
  variants: [
    {
      if: { facts: ['lead.leave_cancelled'] },
      text: '{lead} has not mentioned the cancelled leave, or anything else. The reports arrive on time and slightly shorter. The sister rang the front desk on Tuesday, and {lead} let it go to voicemail.\n\n{partner} noticed first. You have one conversation left this month. This could be the place to spend it.',
    },
  ],
  choices: [
    {
      id: 'ask-directly',
      label: 'Ask what is wrong',
      tradeoff: 'Blunt. It weighs on you, but the team sees you ask.',
      result: '{lead} considers the question for a long while. "Ask me after the next one," {lead.subject} says, and puts {lead.possessive} headset back on. It is not an answer, and you both know {lead.subject} does not usually leave things unfinished. {partner} is glad somebody asked.',
      cause: 'You asked {lead} what was wrong.',
      effects: [
        { type: 'stress', size: 'small' },
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'offer-time',
      label: 'Just sit and listen',
      tradeoff: 'Gentle. Nothing gets decided, and nothing gets worse today.',
      result: 'You bring two cups of tea and do not ask anything. {lead} talks about nothing much, for a long time: an old incident at a ferry company, a boiler, a dog that was never really theirs. At nine {lead.subject} says it is late, and for once goes home first.',
      cause: 'You made time for {lead} when it got quiet.',
      effects: [
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
