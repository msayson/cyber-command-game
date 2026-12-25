import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'gap-hit-hospitals',
  status: 'draft',
  kind: 'story',
  title: 'Your gap gets hit',
  when: { month: [5, 5], facts: ['deputy_funded', 'schools_funded'] },
  cast: { lead: 'incidentLead', junior: 'junior' },
  text: 'It comes on a Saturday. A regional hospital group reports that an intruder is inside its network and has started encrypting file servers. The demand gives 72 hours.\n\nThis is the program you did not fund. The backups sit on the same network as everything else, and the last full restore test is a date nobody can find.\n\nThe new deputy is holding the rest of the desk, which means {lead} is free to take this one, if you ask. A contractor team can be on site by noon, if you can pay them.',
  variants: [
    { if: { facts: ['lead.quit'] }, text: 'It comes on a Saturday. A regional hospital group reports that an intruder is inside its network and has started encrypting file servers. The demand gives 72 hours.\n\nThis is the program you did not fund. The backups sit on the same network as everything else, and the last full restore test is a date nobody can find.\n\nThe new deputy is all the senior cover you have, and can take this one if you ask. A contractor team can be on site by noon, if you can pay them.' },
  ],
  choices: [
    {
      id: 'handle-in-house',
      label: '{lead} handles it',
      tradeoff: 'Costs nothing from the budget. {lead} takes another hit and the hospitals come out weaker.',
      result: '{lead} gets through it, barely. Two servers are lost, weeks of appointments are rebooked by hand, the rebuild drags into summer, and the hospital group says afterwards that it expected more from a national office. {lead} sleeps on the floor of their server room on Sunday night.',
      cause: 'The unfunded hospital gap was hit and {lead} covered it.',
      variants: [
        {
          if: { facts: ['lead.quit'] },
          label: 'The deputy handles it',
          tradeoff: 'Costs nothing from the budget. You cover the desk, and the hospitals come out weaker.',
          result: 'The new deputy gets through it, barely. Servers are lost, weeks of appointments are rebooked by hand, and the hospital group says afterwards that it expected more from a national office. You cover the rest of the desk yourself.',
          cause: 'The unfunded hospital gap was hit and you covered the desk.',
        },
      ],
      effects: [
        { type: 'strain', who: 'lead', size: 'medium' },
        { type: 'busy', who: 'lead' },
        { type: 'security', sector: 'hospitals', amount: -1 },
        { type: 'publicTrust', size: '-small' },
        { type: 'stress', size: 'large', if: { facts: ['lead.quit'] } },
        { type: 'busy', who: 'player', if: { facts: ['lead.quit'] } },
      ],
    },
    {
      id: 'junior-takes',
      label: 'Give it to {junior}',
      tradeoff: 'Costs nothing from the budget. {junior} takes a very hard weekend and the hospitals come out weaker.',
      result: '{junior} works it from Saturday to Monday and gets the hospitals back on their feet, slowly. {junior.Subject} asks you two good questions and one frightened one.',
      cause: 'You gave the unfunded hospital gap to {junior}.',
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
        { type: 'security', sector: 'hospitals', amount: -1 },
        { type: 'publicTrust', size: '-small' },
        { type: 'publicTrust', size: '-small', if: { people: [{ who: 'junior', stat: 'response', below: 3 }] } },
      ],
    },
    {
      id: 'outside-help',
      label: 'Pay for outside help',
      tradeoff: 'Costs budget. {lead} stays clear, and the hospitals get hardened.',
      result: 'A contractor team contains it by Monday. Rebuilding will take the hospital group weeks, and because you paid for the full engagement, the team stays on to separate the backups from the main network. {lead} reads their report at {lead.possessive} desk and finds only one thing to disagree with.',
      cause: 'You paid for outside help when the hospital gap was hit.',
      cost: 3,
      variants: [
        {
          if: { facts: ['lead.quit'] },
          tradeoff: 'Costs budget. The deputy stays on the desk, and the hospitals get hardened.',
          result: 'A contractor team contains it by Monday. Rebuilding will take the hospital group weeks, and because you paid for the full engagement, the team stays on to separate the backups from the main network.',
        },
      ],
      effects: [
        { type: 'security', sector: 'hospitals', amount: 1 },
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
