import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'gap-hit-deputy',
  status: 'draft',
  kind: 'story',
  title: 'Your gap gets hit',
  when: { month: [5, 5], notFacts: ['deputy_funded'] },
  cast: { lead: 'incidentLead', junior: 'junior' },
  text: 'Saturday, 02:14. A water utility\'s billing portal is leaking customer records. At 02:40 a court service reports ransomware on the system that schedules hearings. Both want the national office, and both have people who cannot wait until Monday.\n\nThere is no deputy. There is {lead}, who answered the first call before the second one rang and is already asking you which to take first.\n\nA contractor can take one of the two, if you can pay. Nobody can take both off {lead.object}.',
  variants: [
    { if: { facts: ['lead.quit'] }, text: 'Saturday, 02:14. A water utility\'s billing portal is leaking customer records. At 02:40 a court service reports ransomware on the system that schedules hearings. Both want the national office, and both have people who cannot wait until Monday.\n\nThere is no deputy, and no incident lead. There is you, with a phone in each hand.\n\nA contractor can take one of the two, if you can pay. The other is yours.' },
  ],
  choices: [
    {
      id: 'handle-in-house',
      label: '{lead} handles both',
      tradeoff: 'Free. A brutal forty hours for you both, and the public sees the delays.',
      result: '{lead} works both incidents end to end, one on each screen, while you take the calls {lead.subject} cannot. Hearings are postponed. The utility\'s customers hear a day late. On Sunday evening {lead} types a whole paragraph into the wrong window and sits looking at it for some time.',
      cause: '{lead} covered two incidents alone in one weekend.',
      variants: [
        {
          if: { facts: ['lead.quit'] },
          label: 'Handle both yourself',
          tradeoff: 'Free. A brutal forty hours, and the public sees the delays.',
          result: 'You work both incidents, badly at first. Hearings are postponed. The utility\'s customers hear a day late. On Sunday evening you find you have been reading the same line of a log for some time.',
          cause: 'You covered two incidents alone in one weekend.',
        },
      ],
      effects: [
        { type: 'strain', who: 'lead', size: 'large' },
        { type: 'stress', size: 'large' },
        { type: 'busy', who: 'lead' },
        { type: 'busy', who: 'player' },
        { type: 'publicTrust', size: '-small' },
        { type: 'stress', size: 'medium', if: { facts: ['lead.quit'] } },
        { type: 'publicTrust', size: '-small', if: { facts: ['lead.quit'] } },
      ],
    },
    {
      id: 'junior-takes',
      label: 'Give both to {junior}',
      tradeoff: 'Free. {junior} takes a brutal forty hours, and the public sees the delays.',
      result: '{junior} works both, one on each screen, while you take the calls. Hearings are postponed. On Sunday evening {junior.subject} falls asleep sitting up.',
      cause: 'You gave two weekend incidents to {junior}.',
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
        { type: 'strain', who: 'junior', size: 'medium' },
        { type: 'busy', who: 'junior' },
        { type: 'trust', who: 'junior', size: 'small' },
        { type: 'publicTrust', size: '-small' },
        { type: 'publicTrust', size: '-small', if: { people: [{ who: 'junior', stat: 'response', below: 3 }] } },
      ],
    },
    {
      id: 'outside-help',
      label: 'Pay for outside help with one',
      tradeoff: 'Costs budget. {lead} still works one of them through the night.',
      result: 'A contractor takes the court service and {lead} takes the utility. Both are contained by Sunday. {lead} reads the contractor\'s notes and admits, to the screen rather than to you, that they were fine.',
      cause: 'You bought help for one of two weekend incidents.',
      cost: 3,
      variants: [
        {
          if: { facts: ['lead.quit'] },
          label: 'Pay for help with one, take the other',
          tradeoff: 'Costs budget. You still work one of them through the night.',
          result: 'A contractor takes the court service and you take the utility. Both are contained by Sunday, one of them considerably more neatly than the other.',
        },
      ],
      effects: [
        { type: 'strain', who: 'lead', size: 'small' },
        { type: 'busy', who: 'lead' },
        { type: 'publicTrust', size: 'small' },
        { type: 'stress', size: 'medium', if: { facts: ['lead.quit'] } },
        { type: 'busy', who: 'player', if: { facts: ['lead.quit'] } },
      ],
    },
  ],
})
