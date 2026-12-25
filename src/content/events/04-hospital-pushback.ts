import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'hospital-pushback',
  status: 'draft',
  kind: 'story',
  title: 'A hospital pushes back',
  when: { month: [2, 2] },
  cast: { lead: 'incidentLead', partner: 'partnerLead' },
  text: 'The new access rules require a security key, a small device you plug in or tap, for all staff signing into hospital systems. A stolen password would no longer be enough, and a fake login page can\'t copy the key.\n\nDr. Imelda Carrow, who directs the county hospital group, will not sign. Thousands of keys have to be handed out and set up, some older clinical software can\'t use them, and suppliers who dial in will need their own. A surgeon who has forgotten a key can\'t wait for the help desk between operations, she says. If you force it, she will say on the record that your office put paperwork ahead of patients.\n\nShe is partly right. So are you. {partner} thinks there is a deal in it and would like to be the one who finds it.',
  choices: [
    {
      id: 'insist',
      label: 'Insist on the rules',
      tradeoff: 'The public sees you act. Hospital staff will lose time to it, and {partner} takes the complaints.',
      result: 'The hospital group\'s board, with last month\'s ransomware attack still on its agenda, overrules Dr. Carrow. It approves the money that week and gives the rollout 60 days. The first weeks are rough: a department head is locked out of scheduling for half a morning, on-call doctors are slow to answer while their keys are set up, and the help desk queue runs for hours. {partner} spends the following week taking the same complaint from one caller after another: you have made our work harder.',
      cause: 'You forced the access rules on a reluctant hospital.',
      effects: [
        { type: 'publicTrust', size: 'medium' },
        { type: 'stress', size: 'small' },
        { type: 'trust', who: 'lead', size: 'small' },
        { type: 'trust', who: 'partner', size: '-small' },
      ],
    },
    {
      id: 'compromise',
      label: 'Compromise on a phased rollout',
      tradeoff: 'Less to show the public, and protection arrives later. The partnership holds.',
      result: 'Staff who sign in from outside and the IT administrators get keys within the month. Theatres and wards follow over the next two quarters, once the workstations have been checked and spare keys are waiting at every nurses\' station. Dr. Carrow signs a dated plan. {partner} puts the date in three calendars.',
      cause: 'You agreed a phased rollout with the hospital.',
      requires: { value: { name: 'stress', below: 75 } },
      recommendedBy: 'partner',
      effects: [
        { type: 'publicTrust', size: 'small' },
      ],
    },
    {
      id: 'send-partner',
      label: 'Send {partner} to talk',
      tradeoff: '{partner} is tied up for days. You stay out of the argument.',
      result: '{partner} comes back on Thursday with a deal, a long list of grievances and an invitation to the hospital group\'s summer event. Most of the grievances are fair. {partner} seems pleased to have been trusted with them.',
      cause: 'You sent {partner} to win the hospital round.',
      effects: [
        { type: 'busy', who: 'partner' },
        { type: 'strain', who: 'partner', size: 'small' },
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
  ],
})
