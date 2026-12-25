import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'benefits-breach',
  status: 'draft',
  kind: 'story',
  title: 'Benefits agency breach',
  when: { month: [4, 4] },
  cast: { lead: 'incidentLead', junior: 'junior' },
  text: 'Friday, 16:50. The Benefits Agency reports sign-ins to claimant records from an account that belongs to someone on parental leave. It has been active for six days.\n\nThose records hold addresses, bank details and health notes for people who have very little room for something to go wrong. If this counts as a major incident, Congress has to be told within seven days, and claimants will have to be told too. The first account can say "we do not know yet" and be corrected later. It cannot be late.\n\nThe work is clear enough: close the account, find what else it touched, keep the payment run safe for Monday. The question is who leads it. Whoever does will not sleep much this weekend.',
  variants: [
    { if: { facts: ['lead.quit'] }, text: 'Friday, 16:50. The Benefits Agency reports sign-ins to claimant records from an account that belongs to someone on parental leave. It has been active for six days.\n\nThose records hold addresses, bank details and health notes for people who have very little room for something to go wrong. If this counts as a major incident, Congress has to be told within seven days, and claimants will have to be told too. The first account can say "we do not know yet" and be corrected later. It cannot be late.\n\nThe work is clear enough: close the account, find what else it touched, keep the payment run safe for Monday. With the team a lead short, the question is who runs it. Whoever does will not sleep much this weekend.' },
  ],
  choices: [
    {
      id: 'lead-leads',
      label: '{lead} leads',
      tradeoff: 'The safest hands you have. It is another large one on {lead}\'s shoulders.',
      result: '{lead} contains the breach. The account is closed by evening, two more are found by midnight, and by Sunday there is a draft notice for Congress that answers the questions before they are asked. The payment run goes out. {lead} goes home on Monday at noon and is back at two.',
      cause: '{lead} led the benefits breach.',
      variants: [
        {
          if: { facts: ['lead.quit'] },
          label: 'Lead it yourself',
          tradeoff: 'The team is a lead short. The whole weekend lands on you.',
          result: 'You run it yourself from the desk that used to be someone else\'s. The account is closed by midnight and the notice to Congress goes on Sunday. It takes you twice as long as it should have.',
          cause: 'You led the benefits breach yourself, with no incident lead.',
        },
      ],
      effects: [
        { type: 'strain', who: 'lead', size: 'large' },
        { type: 'trust', who: 'lead', size: 'small' },
        { type: 'busy', who: 'lead' },
        { type: 'security', sector: 'agencies', amount: 1 },
        { type: 'publicTrust', size: 'small' },
        { type: 'stress', size: 'large', if: { facts: ['lead.quit'] } },
        { type: 'busy', who: 'player', if: { facts: ['lead.quit'] } },
      ],
    },
    {
      id: 'junior-leads',
      label: '{junior} leads',
      tradeoff: '{junior} can grow into it. If {junior.subject} is not ready, it lands on {lead} and on you.',
      result: '{junior} takes the call with visible nerves and then works it properly: account closed, logs preserved, agency told what not to touch. {junior.Subject} checks one decision with {lead} and gets a nod. The first notice is drafted with days to spare.',
      cause: 'You trusted {junior} to lead the benefits breach.',
      handledBy: 'junior',
      variants: [
        {
          if: { facts: ['junior.quit', 'lead.quit'] },
          label: 'Let the agency\'s own staff run it',
          tradeoff: 'You have nobody to send. It goes slower, and people will notice.',
          result: 'The agency\'s two administrators work it from a checklist you dictate over the phone. The account is closed on Saturday afternoon, and the notice to Congress goes late on the last day allowed.',
          cause: 'You left the benefits breach to the agency\'s own staff.',
        },
        {
          if: { facts: ['junior.quit'] },
          label: 'Let the agency\'s own staff run it',
          tradeoff: '{lead} only checks their work. It goes slower, and people will notice.',
          result: 'The agency\'s two administrators work it from a checklist, with {lead} checking by phone between other things. The account is closed on Saturday afternoon, and the notice to Congress goes late on the last day allowed.',
          cause: 'You left the benefits breach to the agency\'s own staff.',
        },
        {
          if: { facts: ['lead.quit'], people: [{ who: 'junior', stat: 'response', below: 3 }] },
          tradeoff: '{junior} can grow into it. If {junior.subject} is not ready, it lands on you.',
          result: '{junior} loses the thread by the second night, and there is nobody to hand it to but you.',
          cause: 'You put {junior} in charge of the benefits breach too soon.',
        },
        {
          if: { facts: ['lead.quit'] },
          tradeoff: '{junior} can grow into it. If {junior.subject} is not ready, it lands on you.',
          result: '{junior} takes the call with visible nerves and then works it properly: account closed, logs preserved, agency told what not to touch. The first notice is drafted with days to spare.',
        },
        {
          if: { people: [{ who: 'junior', stat: 'response', below: 3 }] },
          result: '{junior} loses the thread by the second night. {lead} steps in, and so do you.',
          cause: 'You put {junior} in charge of the benefits breach too soon.',
        },
      ],
      effects: [
        { type: 'strain', who: 'junior', size: 'large' },
        // With no lead to lean on, it is heavier still.
        { type: 'strain', who: 'junior', size: 'medium', if: { facts: ['lead.quit'] } },
        { type: 'busy', who: 'junior' },
        { type: 'trust', who: 'junior', size: 'small' },
        { type: 'remember', fact: 'junior.led_breach', if: { notFacts: ['junior.quit'] } },
        // With the junior gone, this is the agency going it alone.
        { type: 'publicTrust', size: '-medium', if: { facts: ['junior.quit'] } },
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
      label: '{lead} leads, {junior} supports',
      tradeoff: 'One person in charge and a second pair of hands. It costs everyone\'s weekend, including yours.',
      result: '{lead} runs the response and gives {junior} the claimant list. You take the agency\'s director and the calls from Congress. It is handled well. Three people order food at midnight and eat it without speaking.',
      cause: '{lead} led the benefits breach with {junior} in support.',
      requires: { value: { name: 'stress', below: 75 }, notFacts: ['junior.quit'] },
      variants: [
        {
          if: { facts: ['lead.quit'] },
          label: 'You lead, {junior} supports',
          tradeoff: 'One person in charge and a second pair of hands. It costs both your weekends.',
          result: 'You run the response and give {junior} the claimant list. It is handled well. The two of you order food at midnight and eat it without speaking.',
          cause: 'You led the benefits breach with {junior} in support.',
        },
      ],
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
