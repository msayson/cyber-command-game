import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'hospital-pushback',
  status: 'draft',
  kind: 'story',
  title: 'A hospital pushes back',
  when: { month: [2, 2] },
  cast: { partner: 'partnerLead' },
  text: 'A hospital director refuses the new access rules. Surgery schedules, they say, cannot wait.',
  choices: [
    {
      id: 'insist',
      label: 'Insist on the rules',
      tradeoff: 'The public sees you act. It is a fight, and {partner} pays for it.',
      result: 'The hospital complies, loudly.',
      cause: 'You forced the access rules on a reluctant hospital.',
      effects: [
        { type: 'publicTrust', size: 'medium' },
        { type: 'stress', size: 'medium' },
        { type: 'trust', who: 'partner', size: '-small' },
      ],
    },
    {
      id: 'compromise',
      label: 'Compromise on a phased rollout',
      tradeoff: 'Less to show the public, steadier partners.',
      result: 'The hospital agrees to a dated plan.',
      cause: 'You agreed a phased rollout with the hospital.',
      recommendedBy: 'partner',
      effects: [
        { type: 'publicTrust', size: 'small' },
      ],
    },
    {
      id: 'send-partner',
      label: 'Send {partner} to talk',
      tradeoff: '{partner} is tied up. You stay clear.',
      result: '{partner} comes back with a deal and a long list of grievances.',
      cause: 'You sent {partner} to win the hospital round.',
      effects: [
        { type: 'busy', who: 'partner' },
        { type: 'strain', who: 'partner', size: 'small' },
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
  ],
})
