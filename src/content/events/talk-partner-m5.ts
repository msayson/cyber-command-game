import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-partner-month-5',
  status: 'draft',
  kind: 'conversation',
  title: 'Before the review',
  when: { month: [5, 5] },
  cast: { partner: 'partnerLead' },
  with: 'partner',
  text: '{partner} has been counting. {partner.Subject} knows who will speak for you at the review, who will not, and who is waiting to see which way the room goes.\n\n"You can have the list," {partner.subject} says, "or we can spend the hour changing it."',
  choices: [
    {
      id: 'hear-it',
      label: 'Ask for the unvarnished version',
      tradeoff: '{partner} will trust you with more. The public sees nothing.',
      result: '{partner} gives it to you straight, name by name, with reasons. Some of the reasons are things you did. One is something {partner} did to protect you, which {partner.subject} mentions once and moves past.',
      cause: 'You asked {partner} for the truth in month 5.',
      effects: [
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'plan-outreach',
      label: 'Plan the next visit together',
      tradeoff: 'The office gets seen doing something. The hard part stays unsaid.',
      result: '{partner} sketches a round of calls to the undecided. By the end of the week two of them have said something measured and positive in public, which from them is a parade.',
      cause: 'You planned outreach with {partner} in month 5.',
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
