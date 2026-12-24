import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'gap-hit-schools',
  status: 'draft',
  kind: 'story',
  title: 'Your gap gets hit',
  when: { month: [5, 5], facts: ['deputy_funded', 'hospitals_funded'] },
  cast: { lead: 'incidentLead' },
  text: 'It comes on a Saturday. Forty staff in the Harrowfield school district clicked a message about revised pay slips, and someone is now reading head teachers\' mail and asking parents for urgent payments.\n\nThis is the program you did not fund. No filtering, no second sign-in step, and no one at the district who does this for a living. Exam results go out in 96 hours through the same system.\n\nThe new deputy is holding the rest of the desk, which means {lead} is free to take this one, if you ask. A contractor team can start tonight, if you can pay them.',
  choices: [
    {
      id: 'handle-in-house',
      label: '{lead} handles it',
      tradeoff: 'Costs nothing from the budget. {lead} takes another hit and the schools come out weaker.',
      result: '{lead} gets through it, barely. Accounts are reset one school at a time, by phone, with caretakers. Results go out a day late. Some parents have already paid. {lead} takes their calls personally, which is not in any job description.',
      cause: 'The unfunded school gap was hit and {lead} covered it.',
      effects: [
        { type: 'strain', who: 'lead', size: 'medium' },
        { type: 'busy', who: 'lead' },
        { type: 'security', sector: 'schools', amount: -1 },
        { type: 'publicTrust', size: '-small' },
      ],
    },
    {
      id: 'outside-help',
      label: 'Pay for outside help',
      tradeoff: 'Costs budget. {lead} stays clear, and the schools get hardened.',
      result: 'A contractor team locks the stolen accounts overnight, then spends the following weeks resetting the rest and switching on the second sign-in step. Teachers actually attend the briefing. Results go out on time. {lead} hears about most of it on Monday, which is a new experience.',
      cause: 'You paid for outside help when the school gap was hit.',
      cost: 3,
      effects: [
        { type: 'security', sector: 'schools', amount: 1 },
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
