import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-partner-month-4',
  status: 'draft',
  kind: 'conversation',
  title: 'Agency nerves',
  when: { month: [4, 4] },
  cast: { partner: 'partnerLead' },
  with: 'partner',
  text: '{partner} says the agencies are watching you closely. Two of their directors are old friends of the board chair.\n\n"They\'re not angry," {partner.subject} says. "They\'re taking notes. With this lot, that\'s worse."',
  choices: [
    {
      id: 'hear-it',
      label: 'Ask for the unvarnished version',
      tradeoff: '{partner} will trust you with more. The public sees nothing.',
      result: '{partner} gives it to you straight. One director thinks you are capable and overstretched. The other thinks you are new, and says it as if it were a condition that might not clear up. {partner} also tells you which of them to believe.',
      cause: 'You asked {partner} for the truth in month 4.',
      effects: [
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'plan-outreach',
      label: 'Plan the next visit together',
      tradeoff: 'The office gets seen doing something. The hard part stays unsaid.',
      result: '{partner} sketches a round of calls and a short monthly note to the agency directors, with one thing fixed and one thing not. The honesty of the second line causes a small, favourable stir.',
      cause: 'You planned outreach with {partner} in month 4.',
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
