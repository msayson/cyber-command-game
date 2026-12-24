import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'weakest-sector-turns',
  status: 'draft',
  kind: 'story',
  title: 'Your weakest sector turns on you',
  when: { month: [6, 6], notFacts: ['lead.resigning'] },
  cast: { lead: 'incidentLead', target: 'weakestSector' },
  text: '{lead} is still here. The trouble comes from outside.\n\nLeaders of the {sector} have written an open letter. Six months, they say, and the office visited everyone else. When something broke they got a leaflet. The Courier has printed it in full, with a list of signatures that grows every few hours.\n\nThe board meets in 48 hours and at least two members read the Courier. Some of what the letter says is unfair. Not all of it.',
  choices: [
    {
      id: 'apologize',
      label: 'Apologize',
      tradeoff: 'Humble, and probably right. It costs you some nerve.',
      result: 'You say the office was slow to reach them and name what will change. The signatories are not delighted, but the second letter does not get written. You reread your own statement several times that night.',
      cause: 'You apologized to the sector you had neglected.',
      effects: [
        { type: 'publicTrust', size: 'small' },
        { type: 'stress', size: 'small' },
      ],
    },
    {
      id: 'bargain',
      label: 'Bargain with a late program',
      tradeoff: 'Costs 1 budget. The sector gets a small program and gets safer.',
      result: 'You offer a late program: sign-in protection, one named contact and two days of on-site help. It is smaller than they asked for and larger than they expected. They call it a first step, which in public is as good as it gets.',
      cause: 'You bought a late truce with your weakest sector.',
      cost: 1,
      requires: { sectors: [{ sector: 'target', below: 3 }] },
      effects: [
        { type: 'security', sector: 'target', amount: 1 },
      ],
    },
    {
      id: 'push-back',
      label: 'Push back',
      tradeoff: 'You feel better for an evening. The public does not.',
      result: 'You set out, with dates, what was offered and not taken up. It is accurate. It also reads as an office arguing with the people it exists to protect, and the argument runs for days.',
      cause: 'You pushed back when your weakest sector turned on you.',
      effects: [
        { type: 'publicTrust', size: '-medium' },
        { type: 'stress', size: '-small' },
      ],
    },
  ],
})
