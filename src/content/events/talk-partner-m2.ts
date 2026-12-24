import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-partner-month-2',
  status: 'draft',
  kind: 'conversation',
  title: 'Partner read-out',
  when: { month: [2, 2] },
  cast: { partner: 'partnerLead' },
  with: 'partner',
  text: '{partner} closes the door and puts a phone face down on the table. {partner.Subject} has spent the week with hospital managers.\n\n"I can give you the version for the board," {partner.subject} says, "or we can plan what we do about it. There isn\'t time for both before my train."',
  choices: [
    {
      id: 'hear-it',
      label: 'Ask for the unvarnished version',
      tradeoff: '{partner} will trust you with more. The public sees nothing.',
      result: '{partner} gives it to you straight. Managers think the office appears after things break and leaves before they are fixed. One of them uses your predecessor\'s name as a verb. {partner} watches to see whether you argue, and you do not.',
      cause: 'You asked {partner} for the truth in month 2.',
      effects: [
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'plan-outreach',
      label: 'Plan the next visit together',
      tradeoff: 'The office gets seen doing something. The hard part stays unsaid.',
      result: '{partner} sketches a round of calls on the back of an agenda: who to see first, who likes to be seen last, who must never be seen on a Monday. Within a fortnight a hospital newsletter says something kind.',
      cause: 'You planned outreach with {partner} in month 2.',
      variants: [
        {
          if: { value: { name: 'publicTrust', above: 59 } },
          tradeoff: 'The public already thinks well of the office, so this will not move it. The hard part stays unsaid.',
        },
      ],
      effects: [
        { type: 'publicTrust', size: 'small', if: { value: { name: 'publicTrust', below: 60 } } },
      ],
    },
  ],
})
