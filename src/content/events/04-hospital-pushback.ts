import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'hospital-pushback',
  status: 'draft',
  kind: 'story',
  title: 'A hospital pushes back',
  when: { month: [2, 2] },
  cast: { partner: 'partnerLead' },
  text: 'The new access rules require a second step to sign in to clinical systems. Stolen passwords are how most intruders get in, and this stops most of that.\n\nDr. Imelda Carrow, who directs the county hospital group, will not sign. Surgery schedules cannot wait while a surgeon hunts for a phone, she says, and theatre staff wear gloves. If you force it, she will say on the record that your office put paperwork ahead of patients.\n\nShe is partly right. So are you. {partner} thinks there is a deal in it and would like to be the one who finds it.',
  choices: [
    {
      id: 'insist',
      label: 'Insist on the rules',
      tradeoff: 'The public sees you act. Hospital staff will lose time to it, and {partner} takes the complaints.',
      result: 'The hospital complies, loudly. A department head is locked out of scheduling for half a morning, on-call doctors are slow to answer because they cannot sign in, and the help desk queue runs for hours. Sign-ins are protected by Friday. {partner} spends the following week taking the same complaint from one caller after another: you have made our work harder.',
      cause: 'You forced the access rules on a reluctant hospital.',
      effects: [
        { type: 'publicTrust', size: 'medium' },
        { type: 'stress', size: 'small' },
        { type: 'trust', who: 'partner', size: '-small' },
      ],
    },
    {
      id: 'compromise',
      label: 'Compromise on a phased rollout',
      tradeoff: 'Less to show the public, and protection arrives later. The partnership holds.',
      result: 'Remote access gets the second step this week, theatres and wards over the next quarter with cards that work through gloves. Dr. Carrow signs a dated plan. {partner} puts the date in three calendars.',
      cause: 'You agreed a phased rollout with the hospital.',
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
