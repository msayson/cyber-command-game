import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'talk-partner-month-3',
  status: 'draft',
  kind: 'conversation',
  title: 'What schools think',
  when: { month: [3, 3] },
  cast: { partner: 'partnerLead' },
  with: 'partner',
  text: '{partner} has notes from a school board meeting that ran to half past ten. Parents asked whether their children\'s records were safe. The head teacher looked at {partner}.\n\n"I said we were working on it," {partner.subject} tells you. "I\'d like to know whether that was true."',
  choices: [
    {
      id: 'hear-it',
      label: 'Ask for the unvarnished version',
      tradeoff: '{partner} will trust you with more. The public sees nothing.',
      result: '{partner} gives it to you straight. Teachers reuse passwords because nobody has given them anything better. The district\'s one technician is off sick. {partner.Subject} promised an answer by the end of term and put your name next to it.',
      cause: 'You asked {partner} for the truth in month 3.',
      effects: [
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'plan-outreach',
      label: 'Plan the next visit together',
      tradeoff: 'The office gets seen doing something. The hard part stays unsaid.',
      result: '{partner} sketches a round of calls and a one-page guide for parents, written without the word "posture". It goes home in school bags on Friday, and some of it is even read.',
      cause: 'You planned outreach with {partner} in month 3.',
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
