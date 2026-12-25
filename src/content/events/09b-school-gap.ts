import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'gap-hit-schools',
  status: 'draft',
  kind: 'story',
  title: 'Your gap gets hit',
  when: { month: [5, 5], facts: ['deputy_funded', 'hospitals_funded'] },
  cast: { lead: 'incidentLead', junior: 'junior' },
  text: 'It comes on a Saturday. Forty staff in the Harrowfield school district clicked a message about revised pay slips, and someone is now reading head teachers\' mail and asking parents for urgent payments.\n\nThis is the program you did not fund. No filtering, no second sign-in step, and no one at the district who does this for a living. Exam results go out in 96 hours through the same system.\n\nThe new deputy is holding the rest of the desk, which means {lead} is free to take this one, if you ask. A contractor team can start tonight, if you can pay them.',
  variants: [
    { if: { facts: ['lead.quit'] }, text: 'It comes on a Saturday. Forty staff in the Harrowfield school district clicked a message about revised pay slips, and someone is now reading head teachers\' mail and asking parents for urgent payments.\n\nThis is the program you did not fund. No filtering, no second sign-in step, and no one at the district who does this for a living. Exam results go out in 96 hours through the same system.\n\nThe new deputy is all the senior cover you have, and can take this one if you ask. A contractor team can start tonight, if you can pay them.' },
  ],
  choices: [
    {
      id: 'handle-in-house',
      label: '{lead} handles it',
      tradeoff: 'Costs nothing from the budget. {lead} takes another hit and the schools come out weaker.',
      result: '{lead} gets through it, barely. Accounts are reset one school at a time, by phone, with caretakers. Results go out a day late. Some parents have already paid. {lead} takes their calls personally, which is not in any job description.',
      cause: 'The unfunded school gap was hit and {lead} covered it.',
      variants: [
        {
          if: { facts: ['lead.quit'] },
          label: 'The deputy handles it',
          tradeoff: 'Costs nothing from the budget. You cover the desk, and the schools come out weaker.',
          result: 'The new deputy gets through it, barely. Accounts are reset one school at a time, by phone. Results go out a day late and some parents have already paid. You cover the rest of the desk yourself.',
          cause: 'The unfunded school gap was hit and you covered the desk.',
        },
      ],
      effects: [
        { type: 'strain', who: 'lead', size: 'medium' },
        { type: 'busy', who: 'lead' },
        { type: 'security', sector: 'schools', amount: -1 },
        { type: 'publicTrust', size: '-small' },
        { type: 'stress', size: 'large', if: { facts: ['lead.quit'] } },
        { type: 'busy', who: 'player', if: { facts: ['lead.quit'] } },
      ],
    },
    {
      id: 'junior-takes',
      label: 'Give it to {junior}',
      tradeoff: 'Costs nothing from the budget. {junior} takes a very hard weekend and the schools come out weaker.',
      result: '{junior} works it from Saturday to Monday and gets the schools back on their feet, slowly. {junior.Subject} asks you two good questions and one frightened one.',
      cause: 'You gave the unfunded school gap to {junior}.',
      // Only once the lead has gone. A junior who has also left matches nothing.
      requires: { facts: ['lead.quit'], people: [{ who: 'junior', stat: 'trust', above: -1 }] },
      handledBy: 'junior',
      variants: [
        {
          if: { people: [{ who: 'junior', stat: 'response', below: 3 }] },
          result: '{junior} is out of {junior.possessive} depth by the second night, and you are on the phone for most of what follows.',
        },
      ],
      effects: [
        { type: 'strain', who: 'junior', size: 'severe' },
        { type: 'busy', who: 'junior' },
        { type: 'trust', who: 'junior', size: 'small' },
        { type: 'security', sector: 'schools', amount: -1 },
        { type: 'publicTrust', size: '-small' },
        { type: 'publicTrust', size: '-small', if: { people: [{ who: 'junior', stat: 'response', below: 3 }] } },
      ],
    },
    {
      id: 'outside-help',
      label: 'Pay for outside help',
      tradeoff: 'Costs budget. {lead} stays clear, and the schools get hardened.',
      result: 'A contractor team locks the stolen accounts overnight, then spends the following weeks resetting the rest and switching on the second sign-in step. Teachers actually attend the briefing. Results go out on time. {lead} hears about most of it on Monday, which is a new experience.',
      cause: 'You paid for outside help when the school gap was hit.',
      cost: 3,
      variants: [
        {
          if: { facts: ['lead.quit'] },
          tradeoff: 'Costs budget. The deputy stays on the desk, and the schools get hardened.',
          result: 'A contractor team locks the stolen accounts overnight, then spends the following weeks resetting the rest and switching on the second sign-in step. Results go out on time.',
        },
      ],
      effects: [
        { type: 'security', sector: 'schools', amount: 1 },
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
