import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'gap-hit-deputy',
  status: 'draft',
  kind: 'story',
  title: 'Your gap gets hit',
  when: { month: [5, 5], notFacts: ['deputy_funded'] },
  cast: { lead: 'incidentLead' },
  text: 'Saturday, 02:14. A water utility\'s billing portal is leaking customer records. At 02:40 a court service reports ransomware on the system that schedules hearings. Both want the national office, and both have people who cannot wait until Monday.\n\nThere is no deputy. There is {lead}, who answered the first call before the second one rang and is already asking you which to take first.\n\nA contractor can take one of the two, if you can pay. Nobody can take both off {lead.object}.',
  choices: [
    {
      id: 'handle-in-house',
      label: '{lead} handles both',
      tradeoff: 'Free. A brutal forty hours for you both, and the public sees the delays.',
      result: '{lead} works both incidents end to end, one on each screen, while you take the calls {lead.subject} cannot. Hearings are postponed. The utility\'s customers hear a day late. On Sunday evening {lead} types a whole paragraph into the wrong window and sits looking at it for some time.',
      cause: '{lead} covered two incidents alone in one weekend.',
      effects: [
        { type: 'strain', who: 'lead', size: 'large' },
        { type: 'stress', size: 'large' },
        { type: 'busy', who: 'lead' },
        { type: 'busy', who: 'player' },
        { type: 'publicTrust', size: '-small' },
      ],
    },
    {
      id: 'outside-help',
      label: 'Pay for outside help with one',
      tradeoff: 'Costs budget. {lead} still works one of them through the night.',
      result: 'A contractor takes the court service and {lead} takes the utility. Both are contained by Sunday. {lead} reads the contractor\'s notes and admits, to the screen rather than to you, that they were fine.',
      cause: 'You bought help for one of two weekend incidents.',
      cost: 3,
      effects: [
        { type: 'strain', who: 'lead', size: 'small' },
        { type: 'busy', who: 'lead' },
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
