import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'budget-cut',
  status: 'draft',
  kind: 'pool',
  title: 'A budget cut arrives',
  when: { month: [2, 5] },
  cast: { partner: 'partnerLead', junior: 'junior' },
  text: 'A circular arrives from the treasury at 17:05 on a Friday. Every office returns a share of its remaining budget, effective immediately, in the interest of shared discipline.\n\nThere is an appeals process. It reports after your review. You can give up reserve money, or you can cancel the round of partner visits {partner} has spent weeks arranging.',
  variants: [
    { if: { facts: ['partner.quit'] }, text: 'A circular arrives from the treasury at 17:05 on a Friday. Every office returns a share of its remaining budget, effective immediately, in the interest of shared discipline.\n\nThere is an appeals process. It reports after your review. You can give up reserve money, or you can cancel the round of partner visits {partner} had spent weeks arranging before leaving.' },
  ],
  choices: [
    {
      id: 'absorb',
      label: 'Take it from reserves',
      tradeoff: 'Services hold. You have less to spend when something happens.',
      result: 'The reserve shrinks. You tell the team nothing changes, which is true until the first thing you cannot pay for.',
      cause: 'You absorbed a budget cut from reserves.',
      effects: [
        { type: 'budget', amount: -1 },
      ],
    },
    {
      id: 'cut-outreach',
      label: 'Cut partner outreach instead',
      tradeoff: 'The reserve is untouched. Partners notice the cancellations.',
      result: '{partner} cancels a round of visits, one apologetic call at a time. A school district says it understands. A hospital says it expected as much. {partner} eats lunch at {partner.possessive} desk all week.',
      cause: 'You cut partner outreach to protect the reserve.',
      variants: [
        {
          if: { facts: ['partner.quit'] },
          tradeoff: 'The reserve is untouched. You make the calls, and partners notice the cancellations.',
          result: 'You cancel the round of visits yourself, working from a list with first names and no notes. A school district asks who you are. A hospital says it expected as much. The calls take most of a week.',
        },
      ],
      effects: [
        { type: 'stress', size: 'small', if: { facts: ['partner.quit'] } },
        { type: 'publicTrust', size: '-small' },
        { type: 'trust', who: 'partner', size: '-small' },
      ],
    },
  ],
})
